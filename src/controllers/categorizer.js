const rules = require("../../merchant-rules.json");

// detect merchant string by matching rules
exports.detectMerchant = (desc = "") => {
  const s = (desc || "").toLowerCase();
  for (const r of rules) {
    for (const pat of r.patterns) {
      if (s.includes(pat.toLowerCase())) return r.merchant;
    }
  }
  // fallback: first 30 chars of description
  return (desc || "").slice(0, 40);
};

// categorize merchant
exports.categorize = (merchant, desc = "") => {
  const m = merchant.toLowerCase();
  for (const r of rules) {
    if (r.merchant.toLowerCase() === m) return r.category;
    for (const pat of r.patterns) {
      if ((merchant + " " + desc).toLowerCase().includes(pat.toLowerCase())) return r.category;
    }
  }
  return "Uncategorized";
};
