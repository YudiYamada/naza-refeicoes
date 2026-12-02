import { openUrl } from "@tauri-apps/plugin-opener";

export async function openWhatsAppOrderMessage(message: string): Promise<void> {
  const kitchenNumber =
    import.meta.env.VITE_KITCHEN_WHATSAPP_NUMBER?.replace(/\D/g, "");

  if (!kitchenNumber) {
    throw new Error(
      "Configure VITE_KITCHEN_WHATSAPP_NUMBER no arquivo .env.local.",
    );
  }

  const appUrl = new URL("whatsapp://send");
  appUrl.searchParams.set("phone", kitchenNumber);
  appUrl.searchParams.set("text", message);

  try {
    await openUrl(appUrl.toString());
    return;
  } catch (appError) {
    const webUrl = new URL("https://web.whatsapp.com/send");
    webUrl.searchParams.set("phone", kitchenNumber);
    webUrl.searchParams.set("text", message);

    try {
      await openUrl(webUrl.toString());
    } catch (webError) {
      const appDetail =
        appError instanceof Error ? ` Aplicativo: ${appError.message}` : "";
      const webDetail =
        webError instanceof Error ? ` WhatsApp Web: ${webError.message}` : "";
      throw new Error(
        `Não foi possível abrir o WhatsApp nem o WhatsApp Web.${appDetail}${webDetail}`,
        { cause: webError },
      );
    }
  }
}
