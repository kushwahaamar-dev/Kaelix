# Kaelix Demo Script

Hey, I'm [name], and this is Kaelix for the Midnight Hackathon.

AI agents are starting to control real DeFi capital, but users need private, verifiable guardrails. Today, proving an agent followed a strategy usually means exposing wallet balances, risk thresholds, transaction history, or the strategy itself.

Kaelix is a private AI firewall for DeFi agents on Midnight.

Here, the user defines a private risk policy. These limits stay hidden. The AI agent proposes a trade: swapping 3,000 USDC into a high-risk token. The guard checks the action against the private policy and blocks it because high-risk exposure would exceed the user's limit.

The agent then revises the trade to 1,500 USDC. This time, the private guard approves it.

Now Kaelix generates a Midnight attestation. The public only sees a commitment, policy ID, and approval result. Wallet balances, strategy logic, thresholds, and AI reasoning remain hidden.

On the verifier page, a DAO, lender, or investor can verify that the AI action followed the user's policy without seeing the private strategy.

That is Kaelix: AI agents can prove they followed the rules without leaking alpha.
