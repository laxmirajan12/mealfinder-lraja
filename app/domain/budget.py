from typing import Optional

# Approximate cost for two (INR) -> budget band.
LOW_MAX = 500
MEDIUM_MAX = 1500


def cost_to_band(cost_for_two: Optional[int]) -> Optional[str]:
    """Map cost for two to low / medium / high. Returns None when cost is invalid."""
    if cost_for_two is None or cost_for_two < 0:
        return None
    if cost_for_two <= LOW_MAX:
        return "low"
    if cost_for_two <= MEDIUM_MAX:
        return "medium"
    return "high"
