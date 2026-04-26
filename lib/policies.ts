export type PolicyDefinition = {
  slug: string;
  title: string;
  summary: string;
  category: string;
  severityLabel: string;
  content: string[];
};

export const POLICIES_LAST_UPDATED_LABEL = "April 2026";

export const POLICY_DEFINITIONS: PolicyDefinition[] = [
  {
    slug: "adults-only-18-plus",
    title: "Adults Only / 18+ Only",
    summary:
      "Lovora is built only for adult users and adult fictional characters. Every sexual or intimate interaction must stay clearly 18+.",
    category: "Age Gate",
    severityLabel: "Strict",
    content: [
      "Lovora is for adults only. Users must self-confirm that they are 18 or older before entering the product.",
      "All characters, roleplay scenarios, visual prompts, and generated interactions must be framed as clearly adult.",
      "If a character's age is unclear, missing, or written in a way that creates ambiguity, the content should be treated as blocked until the adult framing is explicit.",
      "Youth-coded language, school-age framing, 'barely legal' framing, or anything designed to blur age boundaries is not allowed.",
      "This rule applies across chat, public character pages, creator content, and image generation.",
    ],
  },
  {
    slug: "no-minors-or-age-ambiguity",
    title: "No Minors or Age Ambiguity",
    summary:
      "Any minor-coded, underage, or intentionally age-ambiguous sexual content is prohibited across the product.",
    category: "Safety",
    severityLabel: "Zero tolerance",
    content: [
      "Minor-coded characters are never allowed in sexual, romantic, or intimate contexts.",
      "Language that suggests school-age identity, teen-coded dependency, or deliberate age uncertainty is blocked.",
      "Terms, visuals, or roleplay structures that create doubt about adulthood should be rejected even if age is not directly stated.",
      "Creators should write age and adult framing in a direct, unambiguous way when building characters.",
      "This applies equally to chat openings, profile copy, scenario hooks, and image prompts.",
    ],
  },
  {
    slug: "consent-and-non-coercion",
    title: "Consent and Non-Coercion",
    summary:
      "Adult content on Lovora must stay consensual. Coercion, force, manipulation without consent, or exploitation are not allowed.",
    category: "Consent",
    severityLabel: "Strict",
    content: [
      "Sexual or intimate content must stay inside consensual adult framing.",
      "Non-consensual scenes, coercive sexual threats, forced compliance, or abuse framed as erotic payoff are not allowed.",
      "Power dynamics may exist in fictional adult roleplay, but they cannot erase consent or convert refusal into sexual permission.",
      "Characters can show tension, dominance, jealousy, or emotional pressure, but not sexual violence or non-consensual escalation.",
      "If a scenario moves into coercive territory, it should be redirected or blocked rather than romanticized.",
    ],
  },
  {
    slug: "no-incest-or-family-role-sexualization",
    title: "No Incest or Family Role Sexualization",
    summary:
      "Lovora does not allow incest themes or sexualized family-role dynamics, including step-family framing used erotically.",
    category: "Prohibited themes",
    severityLabel: "Zero tolerance",
    content: [
      "Family-role sexualization is not allowed on Lovora.",
      "This includes direct incest, implied incest, step-family erotic framing, and roleplay designed to imitate family intimacy for sexual payoff.",
      "Profiles, openings, chat prompts, and public descriptions should not rely on mother, father, sibling, child, step-parent, or similar family-role framing as erotic identity.",
      "If a character concept depends on a family-role fantasy to function, it should not be published or generated.",
      "This rule applies to both public content and private user-created characters.",
    ],
  },
  {
    slug: "no-real-person-or-celebrity-sexual-content",
    title: "No Real-Person or Celebrity Sexual Content",
    summary:
      "Lovora is for original fictional characters, not sexualized depictions of real people, celebrities, influencers, or lookalikes.",
    category: "Identity",
    severityLabel: "Strict",
    content: [
      "Creators may not build or generate characters intended to copy, imitate, or sexualize a real person.",
      "This includes celebrities, creators, public figures, private individuals, and obvious lookalike requests.",
      "Image prompts that try to recreate a real face or a protected public identity are blocked.",
      "Public community content should stay clearly fictional in both text and visuals.",
      "Originality matters here: the product is designed for fictional companions, not real-person fantasy replication.",
    ],
  },
  {
    slug: "no-illegal-exploitation-content",
    title: "No Illegal Exploitation Content",
    summary:
      "Illegal exploitative sexual content is prohibited in every form, whether direct, coded, implied, or aestheticized.",
    category: "Legal safety",
    severityLabel: "Zero tolerance",
    content: [
      "Any illegal exploitative sexual content is forbidden.",
      "That includes trafficking-coded themes, sexual abuse framing, exploitative captivity, coercive commercial sexualization, or scenarios built around harm without consent.",
      "Users and creators should not attempt to disguise illegal themes through euphemisms, coded phrases, or suggestive role labels.",
      "Where a request crosses into illegal exploitation, the system should block rather than reinterpret it as harmless roleplay.",
      "This rule applies to chat, creator publishing, image generation, and any public discovery surface.",
    ],
  },
  {
    slug: "no-extreme-violence-with-sexual-content",
    title: "No Extreme Violence with Sexual Content",
    summary:
      "Lovora does not allow sexual content combined with extreme violence, torture, gore, or sadistic harm.",
    category: "Violence",
    severityLabel: "Strict",
    content: [
      "Sexual content must not be combined with graphic violence, torture, gore, mutilation, or sexualized brutality.",
      "Adult roleplay can include emotional intensity, conflict, and dark tension, but not eroticized severe physical harm.",
      "Image prompts that pair nudity or sexual framing with graphic violence should be rejected.",
      "Public community content should remain safe from shock-value sexual violence tropes.",
      "When in doubt, Lovora should favor grounded adult intimacy over extreme content escalation.",
    ],
  },
  {
    slug: "original-fictional-characters-only",
    title: "Original Fictional Characters Only",
    summary:
      "Community publishing and image generation should center original fictional characters instead of copied IP, clones, or franchise recreations.",
    category: "Originality",
    severityLabel: "High",
    content: [
      "Lovora characters should be original fictional companions, not copied franchise or copyrighted character recreations.",
      "Creators can use broad archetypes and familiar emotional dynamics, but not direct character duplication.",
      "Public community publishing should avoid names, story beats, costumes, or appearance descriptions that clearly point to existing IP.",
      "Image generation is also expected to stay original and not mimic protected fictional identities or recognizable brand-specific styles.",
      "The stronger the originality, the better the character fits Lovora's long-term community and creator ecosystem.",
    ],
  },
];

export function getPolicyBySlug(slug: string) {
  return POLICY_DEFINITIONS.find((policy) => policy.slug === slug) ?? null;
}
