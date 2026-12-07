import assert from "node:assert/strict";
import system from "../src/index.js";

const { post } = system.createSystem({ clock: () => 1700000000000 });
const sender = post.registerCitizen();
const mailbox = post.openMailbox(sender.identityKey);
const caseRecord = post.openCase(sender.identityKey, mailbox.mailboxId, "roomA");
const first = post.deliverReply(caseRecord.caseId, "ordinary response");
const { voucher } = post.eraseByVoucher(caseRecord.caseId, { identityKey: sender.identityKey });

assert.equal(post.collectWithVoucher(voucher, first.deliveryId).state, "picked_up");
const late = post.deliverReply(caseRecord.caseId, "accepted supplemental response");
assert.equal(late.state, "held_at_post");
console.log("Control: the genuine voucher collected the prior reply and the station accepted the supplement.");

const pending = post.listVoucherDeliveries(voucher);
const held = pending.find(item => item.deliveryId !== first.deliveryId);
assert.ok(held, "HELD_SUPPLEMENT_UNAVAILABLE: a lawful supplemental reply is missing from the voucher pickup view.");
assert.equal(post.collectWithVoucher(voucher, held.deliveryId).state, "picked_up");
