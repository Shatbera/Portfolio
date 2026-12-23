// Scripted portfolio example. No model calls or access to a repository.
const review = document.querySelector(".merge-demo");
const field = name => review.querySelector("[data-" + name + "]");
const policies = {
    pending: {
        rule: "Keep a reminder visible until the user responds, even if they dismiss it.",
        code: "return pending or (recent and not dismissed)",
        outcome: "Show the reminder",
        note: "The pending action takes priority."
    },
    dismissal: {
        rule: "Always hide a dismissed reminder, even when a response is still due.",
        code: "return not dismissed and (recent or pending)",
        outcome: "Hide the reminder",
        note: "Dismissal takes priority."
    }
};
let policy = policies.pending;
let removedPolicy;
let proposal = policy;
let state = "ready";

function renderReview() {
    const staged = state === "staged" || state === "confirm";
    const messages = {
        ready: [proposal?.outcome, proposal?.note, "Approve & stage", "Proposed change to main"],
        expired: ["Approval blocked", "The handbook changed. Review the conflict again.", "Review again", "Expired proposal"],
        missing: ["More context needed", "Ask which rule takes priority. The conflict stays open.", "Restore rule", "No proposal"],
        unreviewed: ["Review required", "Check the conflict against the updated handbook.", "Review again", "Unresolved"],
        staged: ["Only activity.py staged", "The merge is still open. No commit created.", "Undo resolution", "Staged change"],
        confirm: ["Restore the conflict?", "This will unstage activity.py and restore both sides.", "Confirm undo", "Staged change"],
        restored: ["Conflict restored", "Both branches are back. No files staged.", "Review again", "Unresolved"]
    };
    const [outcome, note, action, version] = messages[state];
    review.dataset.state = state;
    review.querySelector(".rule-text").textContent = policy ? "“" + policy.rule + "”" : "The handbook gives no priority rule.";
    field("change").textContent = policy ? "Change rule" : "Restore rule";
    field("change").hidden = staged || state === "missing";
    field("remove").hidden = staged || !policy;
    field("version").textContent = version;
    review.querySelector(".before > span").textContent = proposal ? "−" : " ";
    review.querySelector(".after").hidden = !proposal;
    review.querySelector(".after code").textContent = proposal?.code ?? "";
    review.querySelector(".signal").textContent = state === "expired" ? "!" : ["missing", "unreviewed", "confirm"].includes(state) ? "?" : "✓";
    field("outcome").textContent = outcome;
    field("note").textContent = note;
    field("cancel").hidden = state !== "confirm";
    field("action").textContent = action;
}

function changePolicy(next) {
    policy = next;
    // Even switching back to the previous text requires a new review.
    state = proposal ? "expired" : "unreviewed";
    renderReview();
}

field("change").addEventListener("click", () => {
    if (!policy) return changePolicy(removedPolicy);
    changePolicy(policy === policies.pending ? policies.dismissal : policies.pending);
});
field("remove").addEventListener("click", () => {
    removedPolicy = policy;
    changePolicy(null);
    field("action").focus();
});
field("cancel").addEventListener("click", () => {
    state = "staged";
    renderReview();
    field("action").focus();
});
field("action").addEventListener("click", () => {
    switch (state) {
        case "expired":
        case "unreviewed":
        case "restored":
            proposal = policy;
            state = proposal ? "ready" : "missing";
            break;
        case "missing":
            changePolicy(removedPolicy);
            return;
        case "ready":
            state = "staged";
            break;
        case "staged":
            state = "confirm";
            break;
        case "confirm":
            proposal = null;
            state = "restored";
            break;
    }
    renderReview();
});
renderReview();
review.hidden = false;

const tour = document.querySelector(".tour-player video");
const playButton = document.querySelector(".tour-play");
tour.controls = false;
playButton.hidden = false;
playButton.addEventListener("click", () => {
    playButton.hidden = true;
    tour.controls = true;
    tour.focus();
    tour.play().catch(() => {
        // Leave native controls and the direct file link available on playback errors.
        tour.controls = true;
    });
});
