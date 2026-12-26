## Define the expected behaviour

A useful bug report says what happened, what should have happened and why. This exercise uses a deliberately broken Python helper, not an actual defect in pandas or Patroni.

## Write a failing test

Save this as `test_readings.py`. The contract is to remove missing readings but preserve zero.

```python
import unittest

def readings(values):
    return [value for value in values if value]

class TestReadings(unittest.TestCase):
    def test_zero_is_a_reading(self):
        self.assertEqual(readings([None, 0, 4]), [0, 4])
```

Run `python3 -m unittest -v test_readings`. The result contains only 4 because Python treats both zero and None as false.

## Make one change

Replace `if value` with `if value is not None`. Run the same command. Add a test for an empty input and one for a negative reading.

## Apply the method upstream

For pandas, include a tiny input, expected output, index and dtype. For Patroni, describe the initial cluster state, the event and the expected next state. Use isolated tests rather than changing a live cluster.

Check the project’s contribution guide before submitting. Include the version, reproduction command and before-and-after test output. Never claim an upstream bug based on this toy example.

[← Back to the project: Bug fixes for pandas and Patroni](open-source-fixes.html)
