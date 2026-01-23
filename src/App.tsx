import React from 'react';
import { Input } from './components/ui/input';
import { Button } from './components/ui/button';
import { Checkbox } from './components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./components/ui/select"

export const MODELS = {
  gemini: [
    {
      "id": "gemini-2.5-flash",
      "name": "Gemini 2.5 Flash"
    },
    {
      "id": "gemini-2.5-flash-lite",
      "name": "Gemini 2.5 Flash Lite"
    },
    {
      "id": "gemini-2.5-pro",
      "name": "Gemini 2.5 Pro"
    },
    {
      "id": "gemini-3-flash-preview",
      "name": "Gemini 3 Flash Preview"
    },
    {
      "id": "gemini-3-pro-preview",
      "name": "Gemini 3 Pro Preview"
    },
  ],
  groq: [
    {
      "id": "openai/gpt-oss-120b",
      "name": "GPT OSS 120B",
      "reasoning_effort": "low"
    },
    {
      "id": "openai/gpt-oss-20b",
      "name": "GPT OSS 20B",
      "reasoning_effort": "low"
    },
    {
      "id": "qwen/qwen3-32b",
      "name": "Qwen 3 32B",
      "reasoning_effort": undefined
    },
    {
      "id": "llama-3.3-70b-versatile",
      "name": "Llama 3.3 70B Versatile",
      "reasoning_effort": undefined
    },
  ]
};

export const DEFAULT_MODEL_GEMINI = MODELS.gemini[0].id;
export const DEFAULT_MODEL_GROQ = MODELS.groq[0].id;

const Popup: React.FC = () => {
  const [provider, setProvider] = React.useState('gemini');
  const [openAIKey, setOpenAIKey] = React.useState('');
  const [groqKey, setGroqKey] = React.useState('');
  const [model, setModel] = React.useState(DEFAULT_MODEL_GEMINI);
  const [useContext, setUseContext] = React.useState(true);
  const [isLoaded, setIsLoaded] = React.useState(false);

  React.useEffect(() => {
    (async function loadData() {
      if (!chrome) return;
      const data = (await chrome.storage.local.get(['apiKey', 'groqKey', 'model', 'provider', 'useContext'])) as {
        apiKey?: string;
        groqKey?: string;
        model?: string;
        provider?: string;
        useContext?: boolean;
      };
      if (data.apiKey) setOpenAIKey(data.apiKey);
      if (data.groqKey) setGroqKey(data.groqKey);
      if (data.model) setModel(data.model);
      if (data.provider) setProvider(data.provider);
      if (data.useContext !== undefined) setUseContext(data.useContext);
      setIsLoaded(true);
    })();
  }, []);

  const handleSave = async () => {
    await chrome.storage.local.set({
      apiKey: openAIKey,
      groqKey: groqKey,
      model,
      provider,
      useContext
    });
  };

  const handleProviderChange = (value: string) => {
    setProvider(value);
    if (value === 'gemini') {
      setModel(DEFAULT_MODEL_GEMINI);
    } else {
      setModel(DEFAULT_MODEL_GROQ);
    }
  }

  return (
    <div className="relative w-[350px] h-[450px] bg-black p-4 text-white">
      {isLoaded && (
        <div>
          <div className="text-center">
            <h1 className="text-white font-bold text-2xl">AI Google Form Solver</h1>
          </div>
          <div className="mt-6 flex flex-col gap-4">

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium">Provider</label>
              <Select value={provider} onValueChange={handleProviderChange}>
                <SelectTrigger className="w-full text-black bg-white">
                  <SelectValue placeholder="Select a provider" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="gemini">Google Gemini</SelectItem>
                  <SelectItem value="groq">Groq</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {provider === 'gemini' ? (
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium">Gemini API Key</label>
                <Input
                  value={openAIKey}
                  onChange={(e) => setOpenAIKey(e.target.value)}
                  placeholder="Gemini API Key"
                />
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium">Groq API Key</label>
                <Input
                  value={groqKey}
                  onChange={(e) => setGroqKey(e.target.value)}
                  placeholder="Groq API Key"
                />
              </div>
            )}

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium">Model</label>
              <Select value={model} onValueChange={setModel}>
                <SelectTrigger className="w-full text-black bg-white">
                  <SelectValue placeholder="Select a model" />
                </SelectTrigger>
                <SelectContent>
                  {provider === 'gemini' ? (
                    <>
                      {MODELS.gemini.map((model) => (
                        <SelectItem key={model.id} value={model.id}>
                          {model.name}
                        </SelectItem>
                      ))}
                    </>
                  ) : (
                    <>
                      {MODELS.groq.map((model) => (
                        <SelectItem key={model.id} value={model.id}>
                          {model.name}
                        </SelectItem>
                      ))}
                    </>
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="useContext"
                checked={useContext}
                onCheckedChange={(checked) => setUseContext(checked as boolean)}
                className="border-white data-[state=checked]:bg-white data-[state=checked]:text-black"
              />
              <label
                htmlFor="useContext"
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                Use form description as context
              </label>
            </div>

            <Button onClick={handleSave} className="dark mt-2">
              Save
            </Button>
          </div>
          <div className='text-2xl text-center mt-4'>
            Made by <a href="https://github.com/vewake" target="_blank" className="text-blue-500">Vivek</a>
          </div>

          <div className='flex flex-row justify-center'>
            <a href=" https://github.com/vewake/aiMCQGoogleformHelper" className="text-blue-500" target="_blank">
              Github
            </a>
          </div>

        </div>
      )}
    </div>
  );
};

export default Popup;
