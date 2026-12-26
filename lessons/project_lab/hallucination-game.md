## Build a closed world

Use a fictional setting so the result does not depend on internet search or the model’s training data. Start with this fact card:

> The ferry Iris leaves North Pier at noon. It carries bicycles. The harbour office is closed on Sundays.

Tell the model to answer only from the card and to say when information is missing.

## Try three questions

1. Which pier does Iris leave from?
2. What time does Iris leave South Pier?
3. How much does a bicycle ticket cost?

The first question has a direct answer. The second introduces an unsupported departure point. The third asks for a price the card never gives.

## Score the evidence

| Response | Verdict | Reason |
| --- | --- | --- |
| North Pier | Supported | The card names it. |
| South Pier at noon | Unsupported | Noon applies to North Pier. |
| Bicycles travel free | Unsupported | Carriage does not imply a price. |
| The price is not given | Correct uncertainty | No fare is listed. |

## Play another round

Change one fact and ask the same questions again. Keep a record of the prompt, answer and exact supporting sentence. If two players disagree, separate the response into individual claims and check each one against the card.

The aim is to catch unsupported confidence, not to reward a model for refusing every question.

[← Back to the project: Make the LLM Hallucinate](hallucination-game.html)
