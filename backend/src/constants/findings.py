"""Finding severity + scoring formula version (Day 21+)."""

SEVERITY_INFO = "info"
SEVERITY_LOW = "low"
SEVERITY_MEDIUM = "medium"
SEVERITY_HIGH = "high"

FINDING_SEVERITIES = {
    SEVERITY_INFO,
    SEVERITY_LOW,
    SEVERITY_MEDIUM,
    SEVERITY_HIGH,
}

# Legacy formula labels (historical scripts).
ENGINES_FORMULA_VERSION = "0.2.0-engines"
ROLLUP_FORMULA_VERSION = "0.3.0-engines"

# Live Shopify audits: modules.engines.scoring.FORMULA_VERSION
# Finding codes: missing_<checklist_code> (see shopify_conversion.missing_finding_code)
SHOPIFY_MISSING_PREFIX = "missing_"
