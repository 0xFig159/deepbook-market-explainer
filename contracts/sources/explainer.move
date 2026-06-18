/// Module: explainer
///
/// Core contract for DeepBook Market Explainer.
/// Stores concept cards on-chain and integrates with DeepBook pool data.
/// Designed for Sui Testnet deployment.
module explainer::explainer;

use std::option::{Self, Option};
use std::string::String;
use sui::clock::Clock;
use sui::clock;
use sui::event;
use sui::object::{Self, UID};
use sui::table::{Self, Table};
use sui::transfer;
use sui::tx_context::{Self, TxContext};

// ─── Types ────────────────────────────────────────────────

/// A learning snapshot / concept card stored on-chain.
/// Users generate these to prove they understood a specific DeepBook concept.
public struct ConceptCard has key, store {
    id: UID,
    owner: address,
    concept: String,
    pool_name: String,
    pool_price: String,
    pool_spread: String,
    pool_depth: String,
    created_at: u64,
    walrus_blob_id: Option<String>,
}

/// Registry of all concept cards, shared object.
public struct ConceptCardRegistry has key {
    id: UID,
    cards: Table<u64, ConceptCard>,
    next_id: u64,
}

/// Event emitted when a new concept card is created.
public struct ConceptCardCreated has copy, drop {
    card_id: u64,
    owner: address,
    concept: String,
    pool_name: String,
    created_at: u64,
}

/// Event emitted when a Walrus blob is linked to a card.
public struct WalrusBlobLinked has copy, drop {
    card_id: u64,
    blob_id: String,
}

// ─── Errors ────────────────────────────────────────────────

const ECardNotFound: u64 = 1;
const ENotOwner: u64 = 2;

// ─── Init ──────────────────────────────────────────────────

/// Create the registry on publish.
fun init(ctx: &mut TxContext) {
    let registry = ConceptCardRegistry {
        id: object::new(ctx),
        cards: table::new(ctx),
        next_id: 0,
    };
    transfer::share_object(registry);
}

// ─── Public ──────────────────────────────────────────────

/// Create a new concept card with the given parameters.
public fun create_card(
    registry: &mut ConceptCardRegistry,
    concept: String,
    pool_name: String,
    pool_price: String,
    pool_spread: String,
    pool_depth: String,
    clk: &Clock,
    ctx: &mut TxContext,
): u64 {
    let card_id = registry.next_id;

    let card = ConceptCard {
        id: object::new(ctx),
        owner: tx_context::sender(ctx),
        concept,
        pool_name,
        pool_price,
        pool_spread,
        pool_depth,
        created_at: clock::timestamp_ms(clk),
        walrus_blob_id: option::none<String>(),
    };

    event::emit(ConceptCardCreated {
        card_id,
        owner: tx_context::sender(ctx),
        concept: *&card.concept,
        pool_name: *&card.pool_name,
        created_at: card.created_at,
    });

    table::add(&mut registry.cards, card_id, card);
    registry.next_id = card_id + 1;

    card_id
}

/// Link a Walrus blob ID to an existing concept card.
public fun link_walrus_blob(
    registry: &mut ConceptCardRegistry,
    card_id: u64,
    blob_id: String,
    ctx: &mut TxContext,
) {
    assert!(table::contains(&registry.cards, card_id), ECardNotFound);
    let card = table::borrow_mut(&mut registry.cards, card_id);
    assert!(card.owner == tx_context::sender(ctx), ENotOwner);
    let blob_id_copy = *&blob_id;
    card.walrus_blob_id = option::some(blob_id);
    event::emit(WalrusBlobLinked { card_id, blob_id: blob_id_copy });
}

/// Get a concept card's details (removes from table).
public fun take_card(registry: &mut ConceptCardRegistry, card_id: u64): ConceptCard {
    assert!(table::contains(&registry.cards, card_id), ECardNotFound);
    table::remove(&mut registry.cards, card_id)
}

/// Borrow a concept card (read-only).
public fun borrow_card(registry: &ConceptCardRegistry, card_id: u64): &ConceptCard {
    assert!(table::contains(&registry.cards, card_id), ECardNotFound);
    table::borrow(&registry.cards, card_id)
}

/// Get the total number of cards created.
public fun total_cards(registry: &ConceptCardRegistry): u64 {
    registry.next_id
}
