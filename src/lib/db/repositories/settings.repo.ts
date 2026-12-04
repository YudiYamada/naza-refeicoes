import { z } from "zod";

import {
  type AppSettings,
  AppSettingsSchema,
} from "../../../features/settings/schemas/settings";
import { getDb } from "../client";

const SettingRowSchema = z.object({
  setting_key: z.enum(["kitchen_whatsapp_number", "font_size"]),
  setting_value: z.string(),
});

function getErrorMessage(error: unknown, action: string): Error {
  const detail =
    error instanceof Error
      ? ` Detalhe técnico: ${error.message}`
      : typeof error === "string"
        ? ` Detalhe técnico: ${error}`
        : "";

  return new Error(`Não foi possível ${action}.${detail}`, { cause: error });
}

export async function getAppSettings(): Promise<AppSettings> {
  try {
    const db = await getDb();
    const rows = z.array(SettingRowSchema).parse(
      await db.select<unknown[]>(
        `SELECT setting_key, setting_value
        FROM app_settings
        WHERE setting_key IN ('kitchen_whatsapp_number', 'font_size')`,
      ),
    );
    const settings = new Map(
      rows.map(({ setting_key: key, setting_value: value }) => [key, value]),
    );

    return AppSettingsSchema.parse({
      kitchenWhatsappNumber: settings.get("kitchen_whatsapp_number") ?? "",
      fontSize: settings.get("font_size") ?? "small",
    });
  } catch (error) {
    throw getErrorMessage(error, "carregar as configurações");
  }
}

export async function saveAppSettings(
  rawSettings: AppSettings,
): Promise<AppSettings> {
  try {
    const settings = AppSettingsSchema.parse(rawSettings);
    const kitchenWhatsappNumber =
      settings.kitchenWhatsappNumber.replace(/\D/g, "");
    const db = await getDb();

    await db.execute(
      `INSERT INTO app_settings (setting_key, setting_value)
      VALUES ($1, $2), ($3, $4)
      ON CONFLICT(setting_key) DO UPDATE
      SET setting_value = excluded.setting_value`,
      [
        "kitchen_whatsapp_number",
        kitchenWhatsappNumber,
        "font_size",
        settings.fontSize,
      ],
    );

    return AppSettingsSchema.parse({
      kitchenWhatsappNumber,
      fontSize: settings.fontSize,
    });
  } catch (error) {
    throw getErrorMessage(error, "salvar as configurações");
  }
}
