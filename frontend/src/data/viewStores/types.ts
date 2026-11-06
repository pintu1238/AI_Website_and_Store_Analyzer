export type ViewTemplateId =
  | "pulse"
  | "soundwave"
  | "velora"
  | "girlspurse"
  | "girlsfootwear"
  | "ironfit"
  | "aura"
  | "checkout";

/** Local HTML demo template link (up to VIEW_STORE_MAX per checklist point). */
export type ViewStoreLink = {
  id: string;
  templateId: ViewTemplateId;
  templateName: string;
  where: string;
  /** Public path e.g. /view-templates/pulse/index.html */
  path: string;
  /** Always `#vs-{code}` */
  hash: `#vs-${string}`;
};

export type ViewStoreEntry = {
  code: string;
  label: string;
  links: ViewStoreLink[];
};

/** @deprecated Use ViewTemplateId — kept only if any leftover imports exist */
export type ViewStoreId = ViewTemplateId;
