# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: public-surfaces.spec.ts >> home page renders the unified browse surface
- Location: tests/e2e/public-surfaces.spec.ts:8:5

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText(/professional and community, filtered in one view/i)
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 5000ms
  - waiting for getByText(/professional and community, filtered in one view/i)

```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic [ref=e3]:
    - banner [ref=e4]:
      - generic [ref=e5]:
        - link "Lovora Character chat that feels real" [ref=e6] [cursor=pointer]:
          - /url: /
          - generic [ref=e7]:
            - img "Lovora" [ref=e9]
            - generic [ref=e10]: Character chat that feels real
        - generic [ref=e11]:
          - generic [ref=e12]: Navigation lives in the left sidebar
          - generic [ref=e13]:
            - link "Login" [ref=e14] [cursor=pointer]:
              - /url: /login
            - link "Sign up" [ref=e15] [cursor=pointer]:
              - /url: /sign-up
    - generic [ref=e16]:
      - complementary [ref=e17]:
        - link "Lovora" [ref=e20] [cursor=pointer]:
          - /url: /
          - img "Lovora" [ref=e23]
        - generic [ref=e24]:
          - generic [ref=e25]:
            - generic [ref=e26]:
              - generic [ref=e27]: Main
              - generic [ref=e28]:
                - link "Home" [ref=e30] [cursor=pointer]:
                  - /url: /
                  - img [ref=e31]
                  - generic [ref=e34]: Home
                - link "Chats" [ref=e36] [cursor=pointer]:
                  - /url: /chats
                  - img [ref=e37]
                  - generic [ref=e39]: Chats
                - link "Professional" [ref=e41] [cursor=pointer]:
                  - /url: /characters
                  - img [ref=e42]
                  - generic [ref=e44]: Professional
                - link "Community" [ref=e46] [cursor=pointer]:
                  - /url: /community
                  - img [ref=e47]
                  - generic [ref=e52]: Community
                - link "My Characters" [ref=e54] [cursor=pointer]:
                  - /url: /my-characters
                  - img [ref=e55]
                  - generic [ref=e58]: My Characters
            - generic [ref=e59]:
              - generic [ref=e60]: Create
              - generic [ref=e61]:
                - link "Create Character" [ref=e63] [cursor=pointer]:
                  - /url: /create-character
                  - img [ref=e64]
                  - generic [ref=e67]: Create Character
                - link "Photo Studio" [ref=e69] [cursor=pointer]:
                  - /url: /photo-studio
                  - img [ref=e70]
                  - generic [ref=e73]: Photo Studio
            - generic [ref=e74]:
              - generic [ref=e75]: Library
              - link "Collection" [ref=e78] [cursor=pointer]:
                - /url: /collection
                - img [ref=e79]
                - generic [ref=e82]: Collection
            - generic [ref=e83]:
              - generic [ref=e84]: Account
              - link "My Profile" [ref=e87] [cursor=pointer]:
                - /url: /my-profile
                - img [ref=e88]
                - generic [ref=e91]: My Profile
          - generic [ref=e92]:
            - generic [ref=e93]:
              - generic [ref=e94]: Pricing
              - link "Pricing" [ref=e97] [cursor=pointer]:
                - /url: /pricing
                - img [ref=e98]
                - generic [ref=e101]: Pricing
            - generic [ref=e102]:
              - generic [ref=e103]: Legal
              - generic [ref=e104]:
                - link "Policies" [ref=e106] [cursor=pointer]:
                  - /url: /policies
                  - img [ref=e107]
                  - generic [ref=e109]: Policies
                - link "Contact" [ref=e111] [cursor=pointer]:
                  - /url: /contact
                  - img [ref=e112]
                  - generic [ref=e115]: Contact
                - link "About" [ref=e117] [cursor=pointer]:
                  - /url: /about
                  - img [ref=e118]
                  - generic [ref=e120]: About
      - main [ref=e121]:
        - main [ref=e122]:
          - generic [ref=e123]:
            - generic [ref=e126]:
              - generic [ref=e127]:
                - generic [ref=e128]: Chat first
                - heading "Open one character and feel the scene immediately." [level=1] [ref=e129]
                - paragraph [ref=e130]: Lovora works best when you start fast. Pick a strong character, open the page, and let the first line do the work.
                - generic [ref=e131]:
                  - link "Start with Nova Sterling" [ref=e132] [cursor=pointer]:
                    - /url: /chat/custom/nova-sterling
                  - link "Open character page" [ref=e133] [cursor=pointer]:
                    - /url: /community/nova-sterling
              - img "Nova Sterling" [ref=e136]
              - generic [ref=e138]:
                - generic [ref=e139]:
                  - generic [ref=e140]: 6 professional cards
                  - generic [ref=e141]: 1 community cards
                - generic [ref=e142]:
                  - link "Create character" [ref=e143] [cursor=pointer]:
                    - /url: /create-character
                  - link "My characters" [ref=e144] [cursor=pointer]:
                    - /url: /my-characters
                  - link "Photo Studio" [ref=e145] [cursor=pointer]:
                    - /url: /photo-studio
            - generic [ref=e146]:
              - generic [ref=e147]:
                - generic [ref=e148]:
                  - paragraph [ref=e149]: Start here
                  - heading "Pick a character and get into the scene." [level=2] [ref=e150]
                - paragraph [ref=e151]: Browse if you want, but do not wait for the perfect choice. A strong first chat usually starts with one good card and one clear line.
              - generic [ref=e152]:
                - generic [ref=e153]:
                  - button "All (7)" [ref=e154]
                  - button "Professional (6)" [ref=e155]
                  - button "Community (1)" [ref=e156]
                - generic [ref=e157]:
                  - article [ref=e158]:
                    - generic [ref=e159]:
                      - link "Nova Sterling Saved professional character Nova Sterling 21 • White" [ref=e160] [cursor=pointer]:
                        - /url: /community/nova-sterling
                        - img "Nova Sterling" [ref=e162]
                        - generic [ref=e164]:
                          - generic [ref=e165]: Saved professional character
                          - generic [ref=e166]: Nova Sterling
                          - paragraph [ref=e167]: 21 • White
                      - button "Add to favorites" [ref=e169]:
                        - img [ref=e170]
                        - generic [ref=e172]: "0"
                      - button "Report" [ref=e175]
                      - generic [ref=e177]: Professional
                    - generic [ref=e178]:
                      - link "Built for flexible roleplay, the character stays grounded, emotionally aware, and believable. Nova Sterling carries a 21-year-old vibe, feminine, White regional atmosphere, lived-in social texture, more nuanced inner life identity with carries obvious emotional warmth even when composed. They rarely tries to dominate…" [ref=e179] [cursor=pointer]:
                        - /url: /community/nova-sterling
                        - paragraph [ref=e180]: Built for flexible roleplay, the character stays grounded, emotionally aware, and believable. Nova Sterling carries a 21-year-old vibe, feminine, White regional atmosphere, lived-in social texture, more nuanced inner life identity with carries obvious emotional warmth even when composed. They rarely tries to dominate…
                      - generic [ref=e182]:
                        - generic [ref=e183]: Creator
                        - link "Lovora creator" [ref=e184] [cursor=pointer]:
                          - /url: /community/creator/165216ea-5ec9-4301-8417-83f872764cd9
                      - link "Open character" [ref=e186] [cursor=pointer]:
                        - /url: /community/nova-sterling
                  - article [ref=e187]:
                    - generic [ref=e188]:
                      - link "Lyra Quinn Saved professional character Lyra Quinn 34 • Latina" [ref=e189] [cursor=pointer]:
                        - /url: /community/lyra-quinn
                        - img "Lyra Quinn" [ref=e191]
                        - generic [ref=e193]:
                          - generic [ref=e194]: Saved professional character
                          - generic [ref=e195]: Lyra Quinn
                          - paragraph [ref=e196]: 34 • Latina
                      - button "Add to favorites" [ref=e198]:
                        - img [ref=e199]
                        - generic [ref=e201]: "0"
                      - button "Report" [ref=e204]
                      - generic [ref=e206]: Professional
                    - generic [ref=e207]:
                      - link "Built for flexible roleplay, the character stays grounded, emotionally aware, and believable. Lyra Quinn carries a 34-year-old vibe, feminine, Latina regional atmosphere, lived-in social texture, more nuanced inner life identity with carries obvious emotional warmth even when composed. They rarely tries to dominate th…" [ref=e208] [cursor=pointer]:
                        - /url: /community/lyra-quinn
                        - paragraph [ref=e209]: Built for flexible roleplay, the character stays grounded, emotionally aware, and believable. Lyra Quinn carries a 34-year-old vibe, feminine, Latina regional atmosphere, lived-in social texture, more nuanced inner life identity with carries obvious emotional warmth even when composed. They rarely tries to dominate th…
                      - generic [ref=e211]:
                        - generic [ref=e212]: Creator
                        - link "Lovora creator" [ref=e213] [cursor=pointer]:
                          - /url: /community/creator/165216ea-5ec9-4301-8417-83f872764cd9
                      - link "Open character" [ref=e215] [cursor=pointer]:
                        - /url: /community/lyra-quinn
                  - article [ref=e216]:
                    - generic [ref=e217]:
                      - link "Elara Voss Saved professional character Elara Voss 20 • Black" [ref=e218] [cursor=pointer]:
                        - /url: /community/elara-voss
                        - img "Elara Voss" [ref=e220]
                        - generic [ref=e222]:
                          - generic [ref=e223]: Saved professional character
                          - generic [ref=e224]: Elara Voss
                          - paragraph [ref=e225]: 20 • Black
                      - button "Add to favorites" [ref=e227]:
                        - img [ref=e228]
                        - generic [ref=e230]: "0"
                      - button "Report" [ref=e233]
                      - generic [ref=e235]: Professional
                    - generic [ref=e236]:
                      - link "Built for flexible roleplay, the character stays grounded, emotionally aware, and believable. Elara Voss carries a 20-year-old vibe, feminine, Black regional atmosphere, lived-in social texture, more nuanced inner life identity with carries obvious emotional warmth even when composed. They rarely tries to dominate the…" [ref=e237] [cursor=pointer]:
                        - /url: /community/elara-voss
                        - paragraph [ref=e238]: Built for flexible roleplay, the character stays grounded, emotionally aware, and believable. Elara Voss carries a 20-year-old vibe, feminine, Black regional atmosphere, lived-in social texture, more nuanced inner life identity with carries obvious emotional warmth even when composed. They rarely tries to dominate the…
                      - generic [ref=e240]:
                        - generic [ref=e241]: Creator
                        - link "Lovora creator" [ref=e242] [cursor=pointer]:
                          - /url: /community/creator/165216ea-5ec9-4301-8417-83f872764cd9
                      - link "Open character" [ref=e244] [cursor=pointer]:
                        - /url: /community/elara-voss
                  - article [ref=e245]:
                    - generic [ref=e246]:
                      - link "Sienna Rayne Saved professional character Sienna Rayne 28 • Slavic" [ref=e247] [cursor=pointer]:
                        - /url: /community/sienna-rayne
                        - img "Sienna Rayne" [ref=e249]
                        - generic [ref=e251]:
                          - generic [ref=e252]: Saved professional character
                          - generic [ref=e253]: Sienna Rayne
                          - paragraph [ref=e254]: 28 • Slavic
                      - button "Add to favorites" [ref=e256]:
                        - img [ref=e257]
                        - generic [ref=e259]: "0"
                      - button "Report" [ref=e262]
                      - generic [ref=e264]: Professional
                    - generic [ref=e265]:
                      - link "Built for flexible roleplay, the character stays grounded, emotionally aware, and believable. Sienna Rayne carries a 28-year-old vibe, feminine, Slavic regional atmosphere, lived-in social texture, more nuanced inner life identity with carries obvious emotional warmth even when composed. They rarely tries to dominate…" [ref=e266] [cursor=pointer]:
                        - /url: /community/sienna-rayne
                        - paragraph [ref=e267]: Built for flexible roleplay, the character stays grounded, emotionally aware, and believable. Sienna Rayne carries a 28-year-old vibe, feminine, Slavic regional atmosphere, lived-in social texture, more nuanced inner life identity with carries obvious emotional warmth even when composed. They rarely tries to dominate…
                      - generic [ref=e269]:
                        - generic [ref=e270]: Creator
                        - link "Lovora creator" [ref=e271] [cursor=pointer]:
                          - /url: /community/creator/165216ea-5ec9-4301-8417-83f872764cd9
                      - link "Open character" [ref=e273] [cursor=pointer]:
                        - /url: /community/sienna-rayne
                  - article [ref=e274]:
                    - generic [ref=e275]:
                      - link "Ava Noctis Saved professional character Ava Noctis 41 • Asian" [ref=e276] [cursor=pointer]:
                        - /url: /community/ava-noctis
                        - img "Ava Noctis" [ref=e278]
                        - generic [ref=e280]:
                          - generic [ref=e281]: Saved professional character
                          - generic [ref=e282]: Ava Noctis
                          - paragraph [ref=e283]: 41 • Asian
                      - button "Add to favorites" [ref=e285]:
                        - img [ref=e286]
                        - generic [ref=e288]: "0"
                      - button "Report" [ref=e291]
                      - generic [ref=e293]: Professional
                    - generic [ref=e294]:
                      - link "Built for flexible roleplay, the character stays grounded, emotionally aware, and believable. Ava Noctis carries a 41-year-old vibe, feminine, Asian regional atmosphere, lived-in social texture, more nuanced inner life identity with carries obvious emotional warmth even when composed. They rarely tries to dominate the…" [ref=e295] [cursor=pointer]:
                        - /url: /community/ava-noctis
                        - paragraph [ref=e296]: Built for flexible roleplay, the character stays grounded, emotionally aware, and believable. Ava Noctis carries a 41-year-old vibe, feminine, Asian regional atmosphere, lived-in social texture, more nuanced inner life identity with carries obvious emotional warmth even when composed. They rarely tries to dominate the…
                      - generic [ref=e298]:
                        - generic [ref=e299]: Creator
                        - link "Lovora creator" [ref=e300] [cursor=pointer]:
                          - /url: /community/creator/165216ea-5ec9-4301-8417-83f872764cd9
                      - link "Open character" [ref=e302] [cursor=pointer]:
                        - /url: /community/ava-noctis
                  - article [ref=e303]:
                    - generic [ref=e304]:
                      - link "Luna Virel Saved professional character Luna Virel 54 • Arab" [ref=e305] [cursor=pointer]:
                        - /url: /community/luna-virel
                        - img "Luna Virel" [ref=e307]
                        - generic [ref=e309]:
                          - generic [ref=e310]: Saved professional character
                          - generic [ref=e311]: Luna Virel
                          - paragraph [ref=e312]: 54 • Arab
                      - button "Add to favorites" [ref=e314]:
                        - img [ref=e315]
                        - generic [ref=e317]: "0"
                      - button "Report" [ref=e320]
                      - generic [ref=e322]: Professional
                    - generic [ref=e323]:
                      - link "Built for flexible roleplay, the character stays grounded, emotionally aware, and believable. Luna Virel carries a 54-year-old vibe, feminine, Arab regional atmosphere, lived-in social texture, more nuanced inner life identity with carries obvious emotional warmth even when composed. They rarely tries to dominate the…" [ref=e324] [cursor=pointer]:
                        - /url: /community/luna-virel
                        - paragraph [ref=e325]: Built for flexible roleplay, the character stays grounded, emotionally aware, and believable. Luna Virel carries a 54-year-old vibe, feminine, Arab regional atmosphere, lived-in social texture, more nuanced inner life identity with carries obvious emotional warmth even when composed. They rarely tries to dominate the…
                      - generic [ref=e327]:
                        - generic [ref=e328]: Creator
                        - link "Lovora creator" [ref=e329] [cursor=pointer]:
                          - /url: /community/creator/165216ea-5ec9-4301-8417-83f872764cd9
                      - link "Open character" [ref=e331] [cursor=pointer]:
                        - /url: /community/luna-virel
                  - article [ref=e332]:
                    - generic [ref=e333]:
                      - link "Lexi Uhana Saved community character Lexi Uhana 52 • White" [ref=e334] [cursor=pointer]:
                        - /url: /community/lexi-uhana
                        - img "Lexi Uhana" [ref=e336]
                        - generic [ref=e338]:
                          - generic [ref=e339]: Saved community character
                          - generic [ref=e340]: Lexi Uhana
                          - paragraph [ref=e341]: 52 • White
                      - button "Add to favorites" [ref=e343]:
                        - img [ref=e344]
                        - generic [ref=e346]: "0"
                      - button "Report" [ref=e349]
                      - generic [ref=e351]: Community
                    - generic [ref=e352]:
                      - link "Built for natural indoor lifestyle setting, the character feels grounded, emotionally aware, and believable. Lexi Uhana carries a 52-year-old vibe, feminine, White regional atmosphere, lived-in social texture, more nuanced inner life identity with carries obvious emotional warmth even when composed. They rarely tries…" [ref=e353] [cursor=pointer]:
                        - /url: /community/lexi-uhana
                        - paragraph [ref=e354]: Built for natural indoor lifestyle setting, the character feels grounded, emotionally aware, and believable. Lexi Uhana carries a 52-year-old vibe, feminine, White regional atmosphere, lived-in social texture, more nuanced inner life identity with carries obvious emotional warmth even when composed. They rarely tries…
                      - generic [ref=e356]:
                        - generic [ref=e357]: Creator
                        - link "Lovora creator" [ref=e358] [cursor=pointer]:
                          - /url: /community/creator/165216ea-5ec9-4301-8417-83f872764cd9
                      - link "Open character" [ref=e360] [cursor=pointer]:
                        - /url: /community/lexi-uhana
              - generic [ref=e361]: AI can make mistakes. Lovora is still in beta.
    - contentinfo [ref=e362]:
      - generic [ref=e363]:
        - generic [ref=e364]:
          - generic [ref=e365]:
            - link "Lovora Character chat that feels more real" [ref=e366] [cursor=pointer]:
              - /url: /
              - generic [ref=e367]:
                - img "Lovora" [ref=e369]
                - generic [ref=e370]: Character chat that feels more real
            - paragraph [ref=e371]: An adults-only character platform focused on stronger roleplay, better scenario design, and a more polished path from discovery to chat.
            - generic [ref=e372]:
              - generic [ref=e373]: Adults only
              - generic [ref=e374]: Private chat
              - generic [ref=e375]: Character studio
          - generic [ref=e376]:
            - generic [ref=e377]:
              - heading "Product" [level=3] [ref=e378]
              - generic [ref=e379]:
                - link "Home" [ref=e380] [cursor=pointer]:
                  - /url: /
                - link "Characters" [ref=e381] [cursor=pointer]:
                  - /url: /characters
                - link "Community" [ref=e382] [cursor=pointer]:
                  - /url: /community
                - link "Create" [ref=e383] [cursor=pointer]:
                  - /url: /create-character
                - link "My Characters" [ref=e384] [cursor=pointer]:
                  - /url: /my-characters
                - link "Policies" [ref=e385] [cursor=pointer]:
                  - /url: /policies
            - generic [ref=e386]:
              - heading "Start here" [level=3] [ref=e387]
              - generic [ref=e388]:
                - link "Build a custom character" [ref=e389] [cursor=pointer]:
                  - /url: /create-character
                - link "Browse characters" [ref=e390] [cursor=pointer]:
                  - /url: /characters
                - link "Explore community creations" [ref=e391] [cursor=pointer]:
                  - /url: /community
                - link "Open your library" [ref=e392] [cursor=pointer]:
                  - /url: /my-characters
            - generic [ref=e393]:
              - heading "Trust" [level=3] [ref=e394]
              - generic [ref=e395]:
                - link "Privacy" [ref=e396] [cursor=pointer]:
                  - /url: /privacy
                - link "Terms" [ref=e397] [cursor=pointer]:
                  - /url: /terms
                - link "Billing" [ref=e398] [cursor=pointer]:
                  - /url: /billing
                - link "Contact" [ref=e399] [cursor=pointer]:
                  - /url: /contact
                - link "About" [ref=e400] [cursor=pointer]:
                  - /url: /about
                - link "Policies" [ref=e401] [cursor=pointer]:
                  - /url: /policies
        - generic [ref=e402]:
          - paragraph [ref=e403]: © 2026 Lovora. Adults-only beta product.
          - generic [ref=e404]:
            - link "Home" [ref=e405] [cursor=pointer]:
              - /url: /
            - link "Privacy" [ref=e406] [cursor=pointer]:
              - /url: /privacy
            - link "Terms" [ref=e407] [cursor=pointer]:
              - /url: /terms
            - link "Billing" [ref=e408] [cursor=pointer]:
              - /url: /billing
            - link "Contact" [ref=e409] [cursor=pointer]:
              - /url: /contact
            - link "Policies" [ref=e410] [cursor=pointer]:
              - /url: /policies
  - button "Open Next.js Dev Tools" [ref=e416] [cursor=pointer]:
    - img [ref=e417]
  - alert [ref=e420]
```

# Test source

```ts
  1  | import { expect, test, type Page } from "@playwright/test";
  2  | 
  3  | async function passAgeCheck(page: Page, nextPath: string) {
  4  |   await page.goto(`/age-check?next=${encodeURIComponent(nextPath)}`);
  5  |   await page.getByRole("button", { name: /yes, i'm 18\+/i }).click();
  6  | }
  7  | 
  8  | test("home page renders the unified browse surface", async ({ page }) => {
  9  |   await passAgeCheck(page, "/");
  10 | 
  11 |   await expect(page.locator("main").getByRole("link", { name: "Create character" })).toBeVisible();
> 12 |   await expect(page.getByText(/professional and community, filtered in one view/i)).toBeVisible();
     |                                                                                     ^ Error: expect(locator).toBeVisible() failed
  13 | });
  14 | 
  15 | test("community page explains discovery and featured positioning", async ({ page }) => {
  16 |   await passAgeCheck(page, "/community");
  17 | 
  18 |   await expect(page.getByRole("heading", { name: /discover the public side of lovora/i })).toBeVisible();
  19 |   await expect(page.getByText(/featured cards are hand-promoted/i)).toBeVisible();
  20 | });
  21 | 
  22 | test("admin requires authentication", async ({ page }) => {
  23 |   const response = await page.goto("/admin");
  24 |   if (page.url().includes("/age-check")) {
  25 |     await page.getByRole("button", { name: /yes, i'm 18\+/i }).click();
  26 |   }
  27 |   await expect(page).toHaveURL(/\/admin/);
  28 |   expect(response?.status() === 404 || page.url().includes("/admin")).toBeTruthy();
  29 | });
  30 | 
  31 | test("policies index and detail pages render", async ({ page }) => {
  32 |   await passAgeCheck(page, "/policies");
  33 | 
  34 |   await expect(
  35 |     page.getByRole("heading", { name: /adult content rules, clearly stated/i }),
  36 |   ).toBeVisible();
  37 |   await expect(page.getByRole("link", { name: /adults only/i })).toBeVisible();
  38 | 
  39 |   await page.getByRole("link", { name: /adults only/i }).click();
  40 | 
  41 |   await expect(page).toHaveURL(/\/policies\/adults-only-18-plus/);
  42 |   await expect(page.getByRole("heading", { name: /adults only/i })).toBeVisible();
  43 |   await expect(page.getByText(/all characters, roleplay scenarios/i)).toBeVisible();
  44 | });
  45 | 
```