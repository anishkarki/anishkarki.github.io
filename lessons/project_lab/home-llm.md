## The task

Give a local coding model a small bug with a clear pass condition. You need Python 3 and access to a local model through a chat interface or editor. You can run the exercise by hand before the server is ready.

## Reproduce the failure

Save this as `average.py` and run `python3 average.py`.

```python
def average(values):
    return sum(values) / len(values)

assert average([2, 4]) == 3
assert average([0]) == 0
assert average([]) is None
print("All checks passed")
```

The last assertion triggers a division by zero before Python can compare the result with `None`.

## Ask for a minimal patch

Paste the function and tests into your local assistant. Use this prompt:

> Keep the tests unchanged. Explain the failing case, then return only the corrected function. An empty list should return None.

Review the suggestion before running it. Replace only the function and rerun the script.

## Check the result

A minimal fix is to add `if not values: return None` before the division. Returning zero instead would confuse an empty sample with a real average of zero.

Try another input, `assert average([-3, 1]) == -1`. Record which model you used, whether all checks passed, the wait for the first response and peak memory. Repeat with the same prompt to compare models fairly.

[← Back to the project: A home LLM server for coding](home-llm.html)
