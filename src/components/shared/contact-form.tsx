"use client";

import * as React from "react";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function ContactForm({ defaultName }: { defaultName?: string | null }) {
  const [name, setName] = React.useState(defaultName || "");
  const [phoneOrEmail, setPhoneOrEmail] = React.useState("");
  const [message, setMessage] = React.useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !phoneOrEmail.trim() || !message.trim()) {
      toast.error("Please fill in your name, contact info, and message.");
      return;
    }
    toast.success("Message received! Our spice team will reply within 24 hours.");
    setMessage("");
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label
          htmlFor="contact-name"
          className="mb-1.5 block text-sm font-medium text-cinnamon-700"
        >
          Your Name
        </label>
        <Input
          id="contact-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Full name"
          required
        />
      </div>

      <div>
        <label
          htmlFor="contact-reach"
          className="mb-1.5 block text-sm font-medium text-cinnamon-700"
        >
          Phone Number or Email
        </label>
        <Input
          id="contact-reach"
          value={phoneOrEmail}
          onChange={(e) => setPhoneOrEmail(e.target.value)}
          placeholder="98200 00000 or you@example.com"
          required
        />
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="mb-1.5 block text-sm font-medium text-cinnamon-700"
        >
          Message / Order Number
        </label>
        <textarea
          id="contact-message"
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Ask about bulk wedding packs, custom blends, or an order..."
          required
          className="flex w-full rounded-xl border border-input bg-cream-50 px-3.5 py-2.5 text-sm text-cinnamon-700 shadow-sm placeholder:text-cinnamon-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turmeric-500"
        />
      </div>

      <Button type="submit" size="lg">
        Send Inquiry
        <Send className="h-4 w-4" />
      </Button>
    </form>
  );
}
