import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { OFFICIAL_SOCIAL_LINKS, SocialLinks } from "./SocialLinks";

describe("official social links", () => {
  it("includes only the five active official channels", () => {
    expect(OFFICIAL_SOCIAL_LINKS.map((link) => link.name)).toEqual(["X", "Facebook", "TikTok", "YouTube", "LinkedIn"]);
  });

  it("links YouTube and LinkedIn to the supplied official profiles", () => {
    const markup = renderToStaticMarkup(<SocialLinks />);
    expect(markup).toContain("https://youtube.com/@whisly.online");
    expect(markup).toContain("https://www.linkedin.com/in/whisly-platform-ab340544b");
  });
});
