import type { IsoDateTimeString, Uuid } from "../../shared/model/Identity.js";

export type ContactMessage = {
  id: Uuid;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  createdAt: IsoDateTimeString;
};
