"use client";

import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Mail, MapPin, Clock, ArrowRight } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

const contactInfo = [
  {
    icon: Mail,
    label: "Email",
    value: "support@cardoxa.com",
    href: "mailto:support@cardoxa.com",
  },
  {
    icon: MapPin,
    label: "Location",
    value: "United States",
  },
  {
    icon: Clock,
    label: "Response Time",
    value: "Within 24 hours",
  },
];

const Contact = () => {
  const { t } = useTranslation();
  const { ref: heroRef, isVisible: heroVisible } = useScrollAnimation();
  const { ref: formRef, isVisible: formVisible } = useScrollAnimation();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    
    const form = e.target as HTMLFormElement;
    const name = (form.elements.namedItem('name') as HTMLInputElement).value;
    const email = (form.elements.namedItem('email') as HTMLInputElement).value;
    const subject = (form.elements.namedItem('subject') as HTMLInputElement).value;
    const message = (form.elements.namedItem('message') as HTMLTextAreaElement).value;

    try {
      const { supabase } = await import('@/integrations/supabase/client');
      
      const { error } = await supabase
        .from('contact_messages')
        .insert([
          { name, email, subject, message }
        ]);

      if (error) throw error;

      toast.success("Message sent! We'll get back to you soon.");
      form.reset();
    } catch (error) {
      console.error('Error submitting form:', error);
      toast.error("Failed to send message. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
            <main>
        {/* Hero */}
        <section
          ref={heroRef}
          className={`pt-32 pb-16 sm:pt-40 sm:pb-24 px-6 border-b border-border transition-all duration-700 ${
            heroVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
          }`}
        >
          <div className="container max-w-4xl">
            <p className="text-[10px] font-mono text-muted-foreground tracking-widest uppercase mb-4">
              {t("contact.title")}
            </p>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tighter text-foreground leading-[0.95] mb-6">
              {t("contact.subtitle")}
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground max-w-2xl leading-relaxed">
              {t("contact.description")}
            </p>
          </div>
        </section>

        {/* Content */}
        <section
          ref={formRef}
          className={`py-16 sm:py-24 px-6 transition-all duration-700 ${
            formVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
          }`}
        >
          <div className="container max-w-4xl">
            <div className="grid md:grid-cols-[1fr,1.5fr] gap-12 md:gap-16">
              {/* Info */}
              <div>
                <p className="text-[10px] font-mono text-muted-foreground tracking-widest uppercase mb-6">
                  {t("contact.details")}
                </p>
                <div className="space-y-6">
                  {contactInfo.map((item) => (
                    <div key={item.label} className="flex items-start gap-4">
                      <div className="w-8 h-8 border border-border flex items-center justify-center flex-shrink-0">
                        <item.icon className="w-3.5 h-3.5 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="text-[10px] font-mono text-muted-foreground tracking-widest uppercase mb-1">
                          {t(`contact.${item.label.toLowerCase().replace(/\s+/g, '')}`, item.label)}
                        </p>
                        {item.href ? (
                          <a
                            href={item.href}
                            className="text-sm text-foreground hover:underline"
                          >
                            {item.value}
                          </a>
                        ) : (
                          <p className="text-sm text-foreground">{item.value}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Form */}
              <div className="border border-border p-6 sm:p-8">
                <p className="text-[10px] font-mono text-muted-foreground tracking-widest uppercase mb-6">
                  {t("contact.sendMessage")}
                </p>
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name" className="text-xs uppercase tracking-wider text-muted-foreground">
                        {t("contact.name")}
                      </Label>
                      <Input
                        id="name"
                        required
                        placeholder="Your name"
                        className="rounded-none border-border bg-background h-11 text-sm"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-xs uppercase tracking-wider text-muted-foreground">
                        {t("contact.email")}
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        required
                        placeholder="you@example.com"
                        className="rounded-none border-border bg-background h-11 text-sm"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                      <Label htmlFor="subject" className="text-xs uppercase tracking-wider text-muted-foreground">
                        {t("contact.subject")}
                      </Label>
                    <Input
                      id="subject"
                      required
                      placeholder="What's this about?"
                      className="rounded-none border-border bg-background h-11 text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                      <Label htmlFor="message" className="text-xs uppercase tracking-wider text-muted-foreground">
                        {t("contact.message")}
                      </Label>
                    <Textarea
                      id="message"
                      required
                      rows={5}
                      placeholder="Tell us more..."
                      className="rounded-none border-border bg-background text-sm resize-none"
                    />
                  </div>
                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full h-12 rounded-none text-xs font-semibold tracking-widest uppercase"
                  >
                    {loading ? t("contact.sending", "Sending...") : t("contact.sendMessageButton", "Send Message")}
                    <ArrowRight className="w-3 h-3 ml-2" />
                  </Button>
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>
          </div>
  );
};

export default Contact;
