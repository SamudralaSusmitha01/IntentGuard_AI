import unittest

from app.intervention_policy import ALIGNED, DISTRACTED, UNCERTAIN, InterventionPolicy


class InterventionPolicyTests(unittest.TestCase):
    def setUp(self):
        self.policy = InterventionPolicy()

    def observe(self, at, alignment=DISTRACTED, confidence=0.9):
        return self.policy.observe(at=at, alignment=alignment, confidence=confidence).kind

    def test_one_observation_is_not_enough(self):
        self.assertEqual(self.observe(0), "none")

    def test_two_fast_observations_are_not_enough(self):
        self.assertEqual([self.observe(t) for t in (0, 1, 4)], ["none", "none", "first"])

    def test_60_second_monitoring_requires_second_sample(self):
        self.assertEqual([self.observe(t) for t in (0, 60)], ["none", "first"])

    def test_cooldown_increases_and_caps(self):
        times = (0, 60, 120, 180, 240, 300, 360, 420, 480, 540, 600, 660, 720)
        events = [(t, self.observe(t)) for t in times]
        self.assertEqual([(t, kind) for t, kind in events if kind != "none"],
                         [(60, "first"), (120, "repeat"), (240, "repeat"),
                          (480, "repeat"), (720, "repeat")])

    def test_return_to_task_clears_episode(self):
        self.observe(0)
        self.assertEqual(self.observe(60), "first")
        self.assertEqual(self.observe(120, ALIGNED), "none")
        self.assertEqual(self.observe(180), "none")
        self.assertEqual(self.observe(240), "first")

    def test_uncertain_and_low_confidence_clear_evidence(self):
        self.observe(0)
        self.assertEqual(self.observe(60, UNCERTAIN), "none")
        self.assertEqual(self.observe(120), "none")
        self.assertEqual(self.observe(180, confidence=0.2), "none")
        self.assertEqual(self.observe(240), "none")
        self.assertEqual(self.observe(300), "first")

    def test_long_gap_clears_stale_evidence(self):
        self.observe(0)
        self.assertEqual(self.observe(121), "none")
        self.assertEqual(self.observe(181), "first")

    def test_reset_drops_existing_session_state(self):
        self.observe(10)
        self.observe(70)
        self.policy.reset()
        self.assertEqual(self.observe(0), "none")

    def test_duplicate_timestamp_and_invalid_values_rejected(self):
        self.observe(0)
        with self.assertRaises(ValueError):
            self.observe(0)
        with self.assertRaises(ValueError):
            self.observe(60, confidence=float("nan"))
        with self.assertRaises(ValueError):
            self.observe(60, "unrecognized")

    def test_invalid_configuration_rejected(self):
        for kwargs in ({"min_samples": 1}, {"repeat_intervals": ()},
                       {"min_confidence": 2}, {"max_gap_seconds": 0}):
            with self.subTest(kwargs=kwargs), self.assertRaises(ValueError):
                InterventionPolicy(**kwargs)


if __name__ == "__main__":
    unittest.main()
