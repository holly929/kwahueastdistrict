"use client";
import { useForm } from "react-hook-form";
import { useState, useEffect } from "react";

export default function SMSConfigForm() {
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm();
  const [status, setStatus] = useState("");

  useEffect(() => {
    async function loadSettings() {
      try {
        const res = await fetch('/api/settings/sms');
        if (res.ok) {
          const data = await res.json();
          reset(data);
        }
      } catch (err) {
        console.error("Failed to load SMS settings", err);
      }
    }
    loadSettings();
  }, [reset]);

  const onSave = async (data: any) => {
    setStatus("Saving...");
    const res = await fetch('/api/settings/sms', {
      method: 'POST',
      body: JSON.stringify(data),
    });

    if (res.ok) setStatus("Settings updated successfully!");
    else setStatus("Error saving settings.");
  };

  return (
    <div className="p-6 max-w-md bg-white rounded shadow">
      <h2 className="text-xl font-bold mb-4">SMS Gateway Configuration</h2>
      <form onSubmit={handleSubmit(onSave)} className="flex flex-col gap-4">
        <div>
          <label className="block text-sm font-medium">Provider API URL</label>
          <input 
            {...register("smsProviderUrl")} 
            className="w-full border p-2 rounded" 
            placeholder="https://api.twilio.com/..." 
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Sender ID (e.g. KPDARMS)</label>
          <input 
            {...register("arkeselSenderId")} 
            className="w-full border p-2 rounded" 
            placeholder="Max 11 characters" 
          />
        </div>
        <div>
          <label className="block text-sm font-medium">API Key / Secret</label>
          <input 
            type="password"
            {...register("smsApiKey")} 
            className="w-full border p-2 rounded" 
            placeholder="Enter your production key" 
          />
        </div>
        <button 
          disabled={isSubmitting} 
          className="bg-green-600 text-white p-2 rounded hover:bg-green-700 transition"
        >
          {isSubmitting ? "Updating..." : "Save Configuration"}
        </button>
        {status && <p className="text-sm mt-2 font-semibold">{status}</p>}
      </form>
    </div>
  );
}