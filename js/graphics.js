/**
 * Basic SVG graphics for cities and officers.
 * ROTK Designer: replace the functions below or swap in external assets later.
 * Each helper returns an SVG string that uses currentColor / faction fills.
 */
(function (global) {
  const FACTION_COLORS = {
    cao: "var(--rtk-faction-cao)",
    liu: "var(--rtk-faction-liu)",
    sun: "var(--rtk-faction-sun)",
    yuan: "var(--rtk-faction-yuan)",
    biao: "var(--rtk-faction-biao)",
    none: "var(--rtk-faction-none)"
  };

  function factionColor(owner) {
    return FACTION_COLORS[owner] || FACTION_COLORS.none;
  }

  function cityTier(city) {
    if (city.population >= 65000) return "large";
    if (city.population >= 40000) return "medium";
    return "small";
  }

  function officerRole(officer) {
    const rulers = { cc: 1, lb: 1, sq: 1, ys: 1, lbiao: 1 };
    if (rulers[officer.id]) return "ruler";
    if (officer.intelligence >= 85 && officer.force < 75) return "strategist";
    if (officer.force >= 85) return "warrior";
    return "civil";
  }

  function cityMarkup(city) {
    const tier = cityTier(city);
    const fill = factionColor(city.owner);
    const keepH = tier === "large" ? 18 : tier === "medium" ? 15 : 12;
    const wallW = tier === "large" ? 26 : tier === "medium" ? 22 : 18;
    const x = 16 - wallW / 2;
    return (
      '<ellipse cx="16" cy="28" rx="11" ry="2.2" fill="rgba(0,0,0,0.25)"/>' +
      '<rect x="' + x + '" y="16" width="' + wallW + '" height="11" fill="' + fill + '" stroke="#2b2118" stroke-width="1.2"/>' +
      '<rect x="' + (x + 2) + '" y="13" width="3" height="4" fill="' + fill + '" stroke="#2b2118" stroke-width="1"/>' +
      '<rect x="' + (x + wallW - 5) + '" y="13" width="3" height="4" fill="' + fill + '" stroke="#2b2118" stroke-width="1"/>' +
      '<rect x="13" y="' + (16 - keepH + 8) + '" width="6" height="' + keepH + '" fill="' + fill + '" stroke="#2b2118" stroke-width="1.2"/>' +
      '<polygon points="16,' + (6 - (tier === "large" ? 2 : 0)) + ' 20,12 12,12" fill="#d4b15a" stroke="#2b2118" stroke-width="1"/>' +
      '<rect x="14.5" y="22" width="3" height="5" fill="#2b2118"/>'
    );
  }

  function cityIcon(city, options) {
    const opts = options || {};
    const selected = opts.selected ? " is-selected" : "";
    return (
      '<svg class="city-icon' + selected + '" viewBox="0 0 32 32" width="32" height="32" aria-hidden="true">' +
        cityMarkup(city) +
      "</svg>"
    );
  }

  function officerPortrait(officer, options) {
    const opts = options || {};
    const fill = factionColor(officer.faction);
    const role = officerRole(officer);
    const skin = "#e6c8a0";
    let hat = "";
    if (role === "ruler") {
      hat = '<path d="M10 16 Q20 6 30 16 L28 18 H12 Z" fill="#d4b15a" stroke="#2b2118" stroke-width="1"/>' +
        '<rect x="18.5" y="5" width="3" height="5" fill="#9b2a1f"/>';
    } else if (role === "strategist") {
      hat = '<path d="M11 17 Q20 8 29 17 L27 19 H13 Z" fill="#3a3228" stroke="#2b2118" stroke-width="1"/>' +
        '<path d="M20 8 L22 4 L24 8" fill="none" stroke="#d4b15a" stroke-width="1.2"/>';
    } else if (role === "warrior") {
      hat = '<path d="M9 18 Q20 7 31 18 L29 20 H11 Z" fill="#5a4630" stroke="#2b2118" stroke-width="1"/>' +
        '<rect x="8" y="17" width="24" height="3" fill="#8a6a32"/>';
    } else {
      hat = '<path d="M12 17 Q20 10 28 17 L26 19 H14 Z" fill="#6a5844" stroke="#2b2118" stroke-width="1"/>';
    }
    const beard = officer.force >= 90 || officer.id === "gy" || officer.id === "zf" || officer.id === "hz"
      ? '<path d="M15 26 Q20 31 25 26" fill="#2b2118"/>'
      : "";
    return (
      '<svg class="portrait-svg" viewBox="0 0 40 40" width="40" height="40" role="img" aria-label="' + (opts.label || "") + '">' +
        '<rect x="1" y="1" width="38" height="38" rx="4" fill="' + fill + '" stroke="#d4b15a" stroke-width="1.5"/>' +
        '<circle cx="20" cy="22" r="9" fill="' + skin + '" stroke="#2b2118" stroke-width="1"/>' +
        hat +
        '<circle cx="17" cy="22" r="1.1" fill="#2b2118"/>' +
        '<circle cx="23" cy="22" r="1.1" fill="#2b2118"/>' +
        '<path d="M17 26 Q20 28 23 26" fill="none" stroke="#2b2118" stroke-width="1"/>' +
        beard +
      "</svg>"
    );
  }

  global.ROTKGraphics = {
    factionColor: factionColor,
    cityTier: cityTier,
    officerRole: officerRole,
    cityMarkup: cityMarkup,
    cityIcon: cityIcon,
    officerPortrait: officerPortrait
  };
})(window);
