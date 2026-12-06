'use client';

import { useEffect, useState } from 'react';
import { Phone, Mail, MapPin, Clock, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { PackageSelect } from '@/components/booking/package-select';
import { MarketingPage } from '@/components/layout/marketing-page';
import { PageHero } from '@/components/layout/page-hero';
import { WhatsAppIcon } from '@/components/icons/whatsapp-icon';
import { supabase } from '@/lib/supabase';
import { toast } from '@/hooks/use-toast';
import { useWebsiteContent } from '@/features/website/hooks/use-website-content';
import { SocialLinksBar } from '@/features/website/components/social-links';
import { defaultSiteSettings, fetchSiteSettings } from '@/features/website/site-settings';
import { buildWhatsAppUrl } from '@/lib/whatsapp';

export default function ContactPage() {
  const { content, business } = useWebsiteContent();
  const { contact } = content;
  const [settings, setSettings] = useState(defaultSiteSettings);
  const whatsappHref = buildWhatsAppUrl(business.social.whatsapp || business.phones[0]);
  const [form, setForm] = useState({
    client_name: '',
    client_email: '',
    client_phone: '',
    event_type: '',
    package_name: '',
    message: '',
  });

  useEffect(() => {
    fetchSiteSettings().then(setSettings);
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.from('bookings').insert([{
      client_name: form.client_name,
      client_email: form.client_email,
      client_phone: form.client_phone || null,
      event_type: form.event_type || null,
      package_name: form.package_name || null,
      message: form.message || null,
    }]);
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Message Sent', description: 'We will get back to you soon!' });
      setForm({ client_name: '', client_email: '', client_phone: '', event_type: '', package_name: '', message: '' });
    }
  }

  return (
    <MarketingPage>

      <PageHero eyebrow="Contact" title={contact.hero.title} subtitle={contact.hero.subtitle} />

      <section className="section-pad">
        <div className="page-container">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
            <div>
              <h2 className="font-[family-name:var(--font-playfair)] text-2xl font-bold mb-8">Contact Information</h2>
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Phone className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">Phone</h3>
                    {business.phones.map((phone) => (
                      <a
                        key={phone}
                        href={`tel:${phone.replace(/[^\d+]/g, '')}`}
                        className="block text-muted-foreground text-sm transition-colors hover:text-foreground hover:underline"
                      >
                        {phone}
                      </a>
                    ))}
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="h-12 w-12 rounded-xl bg-[#25D366]/10 flex items-center justify-center flex-shrink-0">
                    <WhatsAppIcon className="h-5 w-5 text-[#25D366]" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">WhatsApp</h3>
                    <p className="text-muted-foreground text-sm mb-2">Chat directly with our team.</p>
                    {whatsappHref && (
                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1EBE5D]"
                      >
                        <WhatsAppIcon className="h-4 w-4" />
                        Chat on WhatsApp
                      </a>
                    )}
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Mail className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">Email</h3>
                    {business.emails.map((email) => (
                      <a
                        key={email}
                        href={`mailto:${email}`}
                        className="block text-muted-foreground text-sm transition-colors hover:text-foreground hover:underline"
                      >
                        {email}
                      </a>
                    ))}
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <MapPin className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">Location</h3>
                    <p className="text-muted-foreground text-sm">{business.addressLine1}</p>
                    {business.addressLine2 && <p className="text-muted-foreground text-sm">{business.addressLine2}</p>}
                    <p className="text-muted-foreground text-sm">{business.city}, {business.country}</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Clock className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">Business Hours</h3>
                    <p className="text-muted-foreground text-sm">{business.hoursWeekday}</p>
                    <p className="text-muted-foreground text-sm">{business.hoursWeekend}</p>
                  </div>
                </div>
              </div>

              <div className="mt-12">
                <h3 className="font-semibold mb-4">Follow Us</h3>
                <SocialLinksBar social={business.social} iconClassName="h-5 w-5" className="gap-4 [&_a]:h-12 [&_a]:w-12 [&_a]:rounded-xl [&_a]:bg-muted" />
              </div>
            </div>

            {settings.featureToggles.bookingInquiryForm && (
            <div className="surface-card p-8">
              <h2 className="font-[family-name:var(--font-playfair)] text-2xl font-bold mb-6">Send a Message</h2>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Name</label>
                    <Input placeholder="Your name" value={form.client_name} onChange={e => setForm({ ...form, client_name: e.target.value })} required />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Email</label>
                    <Input type="email" placeholder="your@email.com" value={form.client_email} onChange={e => setForm({ ...form, client_email: e.target.value })} required />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Phone</label>
                    <Input placeholder="+256..." value={form.client_phone} onChange={e => setForm({ ...form, client_phone: e.target.value })} />
                  </div>
                  <div>
                    <label htmlFor="contact-package" className="text-sm font-medium mb-1.5 block">Package <span className="font-normal text-muted-foreground">(optional)</span></label>
                    <PackageSelect
                      id="contact-package"
                      value={form.package_name}
                      onChange={(value, option) => setForm({ ...form, package_name: value, event_type: option?.eventType ?? '' })}
                    />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Message</label>
                  <Textarea placeholder="Tell us about your event or inquiry..." rows={5} value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} required />
                </div>
                <Button type="submit" className="w-full">
                  <Send className="mr-2 h-4 w-4" /> Send Message
                </Button>
              </form>
            </div>
            )}
          </div>
        </div>
      </section>

      <section className="py-0">
        <div className="h-80 bg-muted/30 flex items-center justify-center">
          <div className="text-center">
            <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground font-medium">{business.mapAddress}</p>
            <p className="text-sm text-muted-foreground mt-1">Interactive map would be displayed here</p>
          </div>
        </div>
      </section>
    </MarketingPage>
  );
}
