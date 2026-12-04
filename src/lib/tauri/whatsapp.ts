import { openUrl } from "@tauri-apps/plugin-opener";

export async function openWhatsAppOrderMessage(
  message: string,
  phoneNumber: string,
): Promise<void> {
  const kitchenNumber = phoneNumber.replace(/\D/g, "");

  if (kitchenNumber.length < 10 || kitchenNumber.length > 15) {
    throw new Error(
      "Configure um número de WhatsApp válido na aba Configurações antes de enviar para a cozinha.",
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
