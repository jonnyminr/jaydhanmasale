"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function ContactForm({ defaultName }: { defaultName?: string | null }) {
  const t = useTranslations("contact");
  const [name, setName] = React.useState(defaultName || "");
  const [phoneOrEmail, setPhoneOrEmail] = React.useState("");
  const [message, setMessage] = React.useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !phoneOrEmail.trim() || !message.trim()) {
      toast.error(t("errorToast"));
      return;
    }
    toast.success(t("successToast"));
    setMessage("");
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label
          htmlFor="contact-name"
          className="mb-1.5 block text-sm font-medium text-cinnamon-700"
        >
          {t("nameLabel")}
        </label>
        <Input
          id="contact-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={t("namePlaceholder")}
          required
        />
      </div>

      <div>
        <label
          htmlFor="contact-reach"
          className="mb-1.5 block text-sm font-medium text-cinnamon-700"
        >
          {t("reachLabel")}
        </label>
        <Input
          id="contact-reach"
          value={phoneOrEmail}
          onChange={(e) => setPhoneOrEmail(e.target.value)}
          placeholder={t("reachPlaceholder")}
          required
        />
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="mb-1.5 block text-sm font-medium text-cinnamon-700"
        >
          {t("messageLabel")}
        </label>
        <textarea
          id="contact-message"
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={t("messagePlaceholder")}
          required
          className="flex w-full rounded-xl border border-input bg-cream-50 px-3.5 py-2.5 text-sm text-cinnamon-700 shadow-sm placeholder:text-cinnamon-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turmeric-500"
        />
      </div>

      <Button type="submit" size="lg">
        {t("submit")}
        <Send className="h-4 w-4" />
      </Button>
    </form>
  );
}
