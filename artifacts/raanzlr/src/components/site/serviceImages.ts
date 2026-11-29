/**
 * Extra pictures for the service pages, so no page shows one picture twice.
 *
 * Every service keeps its main picture (`service.image` in the translations)
 * for the hero and for its cards. Below the hero, a service page used to show
 * that same picture three more times; each of those places now has a picture
 * of its own, keyed here by the service slug:
 *
 *   helps     beside "How this helps you" (under the schematic)
 *   audience  behind the dark half of the company / customers panel
 *   process   on the pinned "From kickoff to launch" stage. The steps are
 *             different for every service, so there is one picture per
 *             service and the stage pushes in on it step by step
 *
 * The services hub has two more, for its two answer-first blocks.
 *
 * All of them are decorative (the text beside them carries the meaning), so
 * they are rendered with an empty alt, lazily, at 1400 x 781. The files live
 * in `public/services/extra/`.
 */
export interface ServicePictures {
  helps: string;
  audience: string;
  process: string;
}

const extra = (name: string) => `/services/extra/${name}.webp`;

const pictures = (slug: string): ServicePictures => ({
  helps: extra(`${slug}-helps`),
  audience: extra(`${slug}-audience`),
  process: extra(`${slug}-process`),
});

export const SERVICE_PICTURES: Record<string, ServicePictures> = {
  "ai-chatbots": pictures("ai-chatbots"),
  "workflow-automation": pictures("workflow-automation"),
  "ai-video-dubbing": pictures("ai-video-dubbing"),
  "web-development": pictures("web-development"),
  "mobile-apps": pictures("mobile-apps"),
  "custom-ai": pictures("custom-ai"),
  "crm-integration": pictures("crm-integration"),
  "ui-ux": pictures("ui-ux"),
  dashboards: pictures("dashboards"),
  consulting: pictures("consulting"),
};

/** The two answer-first blocks at the top of the services hub. */
export const SERVICES_HUB_PICTURES = {
  automation: extra("hub-automation"),
  company: extra("hub-company"),
} as const;
