import { useEffect, useState } from "react";
import { KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import {
  AISettings as Settings,
  API_URL,
  OPEN_AI_SETTINGS,
  aiHeaders,
  clearAISettings,
  loadAISettings,
  post,
  saveAISettings,
} from "@/lib/api";

const PROVIDER_LABELS: Record<string, string> = {
  openai: "OpenAI",
  anthropic: "Anthropic (Claude)",
  gemini: "Google Gemini",
  groq: "Groq",
  openrouter: "OpenRouter (many models)",
  mistral: "Mistral",
  deepseek: "DeepSeek",
  xai: "xAI (Grok)",
  custom: "Custom / local (Ollama)",
};

const EMPTY: Settings = { provider: "", apiKey: "", model: "", baseUrl: "" };

const AISettings = () => {
  const [open, setOpen] = useState(false);
  const [providers, setProviders] = useState<string[]>([]);
  const [form, setForm] = useState<Settings>(EMPTY);
  const [remember, setRemember] = useState(false);
  const [models, setModels] = useState<string[]>([]);
  const [busy, setBusy] = useState<"models" | "save" | null>(null);
  const [error, setError] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener(OPEN_AI_SETTINGS, show);
    return () => window.removeEventListener(OPEN_AI_SETTINGS, show);
  }, []);

  useEffect(() => {
    if (!open) return;
    const { remember: remembered = false, ...saved } = loadAISettings() ?? EMPTY as Settings & { remember?: boolean };
    setForm(saved);
    setRemember(remembered);
    setModels([]);
    setError("");
    fetch(`${API_URL}/llm/providers`)
      .then((res) => res.json())
      .then((data) => setProviders(data.providers))
      .catch(() => setError("Could not reach the server. Check that it is running."));
  }, [open]);

  const update = (change: Partial<Settings>) => {
    setForm((prev) => ({ ...prev, ...change }));
    setError("");
  };

  const run = async (action: "models" | "save", task: () => Promise<void>) => {
    setBusy(action);
    setError("");
    try {
      await task();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(null);
    }
  };

  const loadModels = () =>
    run("models", async () => {
      const { data } = await post("/llm/models", { headers: aiHeaders(form) });
      setModels(data.models);
    });

  const save = () =>
    run("save", async () => {
      await post("/llm/test", { headers: aiHeaders(form) });
      saveAISettings(form, remember);
      setOpen(false);
      toast({ title: "AI connected", description: `Using ${form.model}.` });
    });

  const remove = () => {
    clearAISettings();
    setForm(EMPTY);
    setRemember(false);
    setModels([]);
    toast({ title: "API key removed from this browser" });
  };

  const isCustom = form.provider === "custom";
  const hasAccess = isCustom ? !!form.baseUrl : !!form.provider && !!form.apiKey;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <KeyRound className="h-5 w-5" /> AI Settings
          </DialogTitle>
          <DialogDescription>
            Use your own API key. It stays in this browser and is sent only with your requests; our server never saves
            it. Your provider may charge you for usage.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label htmlFor="ai-provider">Provider</Label>
            {/* Clear the key on change so it is never sent to a different provider. */}
            <Select
              value={form.provider}
              onValueChange={(provider) => {
                update({ ...EMPTY, provider, baseUrl: provider === "custom" ? "http://localhost:11434/v1" : "" });
                setModels([]);
              }}
            >
              <SelectTrigger id="ai-provider">
                <SelectValue placeholder="Choose a provider" />
              </SelectTrigger>
              <SelectContent>
                {providers.map((id) => (
                  <SelectItem key={id} value={id}>
                    {PROVIDER_LABELS[id] ?? id}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {isCustom && (
            <div>
              <Label htmlFor="ai-url">Base URL</Label>
              <Input id="ai-url" value={form.baseUrl} onChange={(e) => update({ baseUrl: e.target.value.trim() })} />
            </div>
          )}

          <div>
            <Label htmlFor="ai-key">API key{isCustom && " (optional)"}</Label>
            <Input
              id="ai-key"
              type="password"
              autoComplete="off"
              value={form.apiKey}
              onChange={(e) => update({ apiKey: e.target.value.trim() })}
            />
          </div>

          <div>
            <Label htmlFor="ai-model">Model</Label>
            <div className="flex gap-2">
              <Input
                id="ai-model"
                list="ai-models"
                placeholder="Load the list or type a model name"
                value={form.model}
                onChange={(e) => update({ model: e.target.value.trim() })}
              />
              <Button type="button" variant="outline" onClick={loadModels} disabled={!hasAccess || busy !== null}>
                {busy === "models" ? "Loading..." : "Load models"}
              </Button>
            </div>
            <datalist id="ai-models">
              {models.map((model) => (
                <option key={model} value={model} />
              ))}
            </datalist>
            {models.length > 0 && (
              <p className="text-xs text-muted-foreground mt-1">
                {models.length} models found. Click the field to choose a chat model.
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Checkbox id="ai-remember" checked={remember} onCheckedChange={(value) => setRemember(value === true)} />
            <Label htmlFor="ai-remember" className="font-normal">
              Remember on this device (not on shared computers)
            </Label>
          </div>

          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button type="button" variant="ghost" onClick={remove} disabled={busy !== null}>
            Remove key
          </Button>
          <Button type="button" onClick={save} disabled={!hasAccess || !form.model || busy !== null}>
            {busy === "save" ? "Testing..." : "Test and save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AISettings;
