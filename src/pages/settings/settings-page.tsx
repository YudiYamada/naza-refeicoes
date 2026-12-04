import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";

import {
  useAppSettings,
  useSaveAppSettings,
} from "../../features/settings/hooks/use-settings";
import {
  type AppSettings,
  AppSettingsSchema,
} from "../../features/settings/schemas/settings";

const FIELD_CLASS =
  "form-field [&_input]:[height:36px] [&_input]:[width:100%] [&_input]:[border-radius:6px] [&_input]:[padding:0_10px] [&_input]:[color:var(--palette-neutral-e0e1e4)] [&_input]:[background:var(--palette-neutral-191a1d)] [&_input]:[border:1px_solid_var(--palette-neutral-303236)] [&_input]:[font:inherit] [&_select]:[height:36px] [&_select]:[width:100%] [&_select]:[border-radius:6px] [&_select]:[padding:0_10px] [&_select]:[color:var(--palette-neutral-e0e1e4)] [&_select]:[color-scheme:dark] [&_select]:[background:var(--palette-neutral-191a1d)] [&_select]:[border:1px_solid_var(--palette-neutral-303236)] [&_select]:[font:inherit] [&_input::placeholder]:[color:var(--palette-neutral-64676e)] [&.form-field]:[display:grid] [&.form-field]:[gap:6px] [&.form-field]:[font-size:calc(11px_*_var(--app-font-scale))] [&.form-field]:[color:var(--palette-neutral-babcc1)]";

export function SettingsPage() {
  const settingsQuery = useAppSettings();
  const saveSettingsMutation = useSaveAppSettings();
  const form = useForm<AppSettings>({
    resolver: zodResolver(AppSettingsSchema),
    defaultValues: {
      kitchenWhatsappNumber: "",
      fontSize: "small",
    },
  });
  const { reset } = form;

  useEffect(() => {
    if (settingsQuery.data) {
      reset(settingsQuery.data);
    }
  }, [reset, settingsQuery.data]);

  const saveSettings = form.handleSubmit((settings) => {
    saveSettingsMutation.mutate(settings, {
      onSuccess: () => window.alert("Configurações salvas."),
    });
  });

  return (
    <div className="settings-page [&.settings-page]:[display:flex] [&.settings-page]:[min-height:0] [&.settings-page]:[flex:1] [&.settings-page]:[flex-direction:column] [&.settings-page]:[gap:16px]">
      <header className="[&_h1]:[margin:0] [&_h1]:[font-size:calc(18px_*_var(--app-font-scale))] [&_h1]:[font-weight:700] [&_h1]:[color:var(--palette-neutral-f0f0f2)] [&_p]:[margin:3px_0_0] [&_p]:[font-size:calc(11px_*_var(--app-font-scale))] [&_p]:[color:var(--palette-neutral-9699a1)]">
        <h1>Configurações</h1>
        <p>Personalize os envios e a leitura do aplicativo.</p>
      </header>

      {settingsQuery.isError && (
        <p className="form-message" role="alert">
          {settingsQuery.error.message}
        </p>
      )}

      <form
        className="[display:grid] [max-width:640px] [gap:14px]"
        onSubmit={saveSettings}
      >
        <section className="[display:grid] [gap:14px] [border-radius:8px] [padding:16px] [background:var(--palette-neutral-202224)] [border:1px_solid_var(--palette-neutral-303134)]">
          <div>
            <h2 className="[margin:0] [font-size:calc(13px_*_var(--app-font-scale))] [font-weight:700] [color:var(--palette-neutral-e2e3e6)]">
              WhatsApp da cozinha
            </h2>
            <p className="[margin:4px_0_0] [font-size:calc(10px_*_var(--app-font-scale))] [line-height:1.5] [color:var(--palette-neutral-9699a1)]">
              Os pedidos enviados para a cozinha serão direcionados para este
              número. Inclua o código do país, DDD e telefone.
            </p>
          </div>
          <label className={FIELD_CLASS}>
            Número de WhatsApp
            <input
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="Ex.: 5511999999999"
              {...form.register("kitchenWhatsappNumber")}
              disabled={settingsQuery.isLoading || saveSettingsMutation.isPending}
            />
            {form.formState.errors.kitchenWhatsappNumber?.message && (
              <small role="alert">
                {form.formState.errors.kitchenWhatsappNumber.message}
              </small>
            )}
          </label>
        </section>

        <section className="[display:grid] [gap:14px] [border-radius:8px] [padding:16px] [background:var(--palette-neutral-202224)] [border:1px_solid_var(--palette-neutral-303134)]">
          <div>
            <h2 className="[margin:0] [font-size:calc(13px_*_var(--app-font-scale))] [font-weight:700] [color:var(--palette-neutral-e2e3e6)]">
              Tamanho da fonte
            </h2>
            <p className="[margin:4px_0_0] [font-size:calc(10px_*_var(--app-font-scale))] [line-height:1.5] [color:var(--palette-neutral-9699a1)]">
              O tamanho pequeno é o padrão. Médio aumenta 25% e grande aumenta
              50%.
            </p>
          </div>
          <label className={FIELD_CLASS}>
            Tamanho
            <select
              {...form.register("fontSize")}
              disabled={settingsQuery.isLoading || saveSettingsMutation.isPending}
            >
              <option value="small">Pequeno · 100%</option>
              <option value="medium">Médio · 125%</option>
              <option value="large">Grande · 150%</option>
            </select>
          </label>
        </section>

        {saveSettingsMutation.error && (
          <p className="form-message" role="alert">
            {saveSettingsMutation.error.message}
          </p>
        )}
        <button
          className="form-submit [&.form-submit]:[width:max-content] [&.form-submit]:[min-height:34px] [&.form-submit]:[cursor:pointer] [&.form-submit]:[border-radius:6px] [&.form-submit]:[padding:0_14px] [&.form-submit]:[font-size:calc(11px_*_var(--app-font-scale))] [&.form-submit]:[font-weight:700] [&.form-submit]:[color:white] [&.form-submit]:[background:var(--palette-red-ff2851)] [&.form-submit]:[border:0] [&:disabled]:[cursor:wait] [&:disabled]:[opacity:0.6]"
          type="submit"
          disabled={
            settingsQuery.isLoading ||
            settingsQuery.isError ||
            saveSettingsMutation.isPending
          }
        >
          {saveSettingsMutation.isPending ? "Salvando..." : "Salvar configurações"}
        </button>
      </form>
    </div>
  );
}
