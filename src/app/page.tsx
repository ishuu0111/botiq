import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  Clock,
  Heart,
  MapPin,
  MessageCircle,
  Phone,
  PhoneCall,
  Scissors,
  Search,
  Shield,
  Sparkles,
  Star,
  Truck,
  Zap,
} from "lucide-react";
import { HeroSection } from "@/components/ui/HeroSection";
import { GalleryShowcase } from "@/components/ui/GalleryShowcase";
import { BrassBoutiqueRack } from "@/components/3d/BrassBoutiqueRack";
import { PriceEstimator } from "@/components/ui/PriceEstimator";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { TestimonialsCarousel } from "@/components/ui/TestimonialsCarousel";

/* ─── Real Pinterest / Unsplash style textile images ─── */
const FEATURED_IMAGES = [
  {
    url: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=500&h=600&fit=crop",
    label: "Bridal Maggam",
  },
  {
    url: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=500&h=600&fit=crop",
    label: "Designer Blouse",
  },
  {
    url: "https://images.unsplash.com/photo-1594040226829-7f251ab46d80?w=500&h=600&fit=crop",
    label: "Wedding Outfit",
  },
  {
    url: "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=500&h=600&fit=crop",
    label: "Hand Embroidery",
  },
];

export default function HomePage() {
  return (
    <div>
      {/* ─── STUNNING HERO WITH REAL IMAGES ─── */}
      <HeroSection />

      {/* ─── TRUST STRIP ─── */}
      <ScrollReveal>
        <section className="border-y border-[#d4a437]/30 bg-white/60 backdrop-blur-sm">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs sm:text-sm text-[#4a3c31] font-medium">
            {[
              { icon: CheckCircle2, text: "Clear Rates — No Hidden Charges" },
              { icon: Truck, text: "On-Time Delivery Always" },
              { icon: Shield, text: "500+ Families Trust Us" },
              { icon: Heart, text: "Handcrafted with Love" },
            ].map((item) => (
              <div key={item.text} className="flex items-center gap-2">
                <item.icon className="w-4 h-4 text-[#0f4c45] shrink-0" />
                <span>{item.text}</span>
              </div>
            ))}
          </div>
        </section>
      </ScrollReveal>

      {/* ─── FEATURED WORK GRID (Real Images) ─── */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 max-w-7xl mx-auto">
        <ScrollReveal>
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#8b1e3f]/10 px-4 py-1.5 text-xs uppercase tracking-[0.2em] text-[#8b1e3f] font-bold">
              <Sparkles className="w-3.5 h-3.5" /> Featured Work
            </span>
            <h2 className="mt-4 text-3xl sm:text-5xl font-bold text-[#1f1712]">
              See What We <span className="text-[#8b1e3f]">Create</span>
            </h2>
            <p className="mt-3 text-base sm:text-lg text-[#5e5045]">
              Real designs stitched at our Vizianagaram shop — bridal maggam,
              computer embroidery, silk blouses, and more.
            </p>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 perspective-1200">
          {FEATURED_IMAGES.map((img, idx) => (
            <ScrollReveal key={img.label} animation="reveal-up" delay={idx * 120}>
              <div className="card-3d-hover group relative rounded-2xl overflow-hidden aspect-[5/6] shadow-lg">
                <img
                  src={img.url}
                  alt={img.label}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500">
                  <span className="inline-block rounded-full bg-[#d4a437] px-3 py-1 text-xs font-bold text-[#1f1712]">
                    {img.label}
                  </span>
                </div>
                <div className="absolute inset-0 rounded-2xl border-2 border-transparent group-hover:border-[#d4a437] transition-colors duration-500 pointer-events-none" />
              </div>
            </ScrollReveal>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/designs"
            className="group inline-flex items-center gap-2.5 rounded-2xl bg-[#8b1e3f] hover:bg-[#68122d] text-white font-bold px-7 py-4 text-base transition-all duration-300 shadow-xl hover:shadow-2xl hover:shadow-[#8b1e3f]/30 hover:-translate-y-0.5"
          >
            <Search className="w-5 h-5" />
            <span>Browse All Designs &amp; Prices</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </section>

      {/* ─── WHY CHOOSE SONIA BOTIQ ─── */}
      <section className="bg-[#f6efe2]/70 border-y border-[#b8860b]/20 py-16 sm:py-24 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <ScrollReveal>
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="text-xs uppercase tracking-[0.22em] text-[#8b1e3f] font-semibold">
                Why Choose Us
              </span>
              <h2 className="mt-3 text-3xl sm:text-5xl font-bold text-[#1f1712]">
                Why <span className="text-[#8b1e3f]">500+ Families</span> Choose Sonia Botiq
              </h2>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 perspective-1200">
            {[
              {
                icon: Scissors,
                title: "Perfect Fitting",
                desc: "Every outfit is measured carefully and stitched for the best fit — no loose stitching, no complaints.",
                color: "#0f4c45",
              },
              {
                icon: Zap,
                title: "Quick Delivery",
                desc: "Most blouses and tops are ready in 2 days. Even heavy maggam work takes just 5-7 days.",
                color: "#8b1e3f",
              },
              {
                icon: Star,
                title: "Top Quality Work",
                desc: "We use strong thread, neat lining, and clean finishing. Your outfit will last for years.",
                color: "#b8860b",
              },
              {
                icon: Heart,
                title: "Fair Prices",
                desc: "No surprise charges. What we quote is what you pay. Check prices on our website first.",
                color: "#68122d",
              },
            ].map((item, idx) => (
              <ScrollReveal key={item.title} animation="reveal-up" delay={idx * 100}>
                <div className="card-3d-hover rounded-2xl bg-white brass-border-strong p-6 sm:p-7 space-y-4 shadow-sm h-full">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center shadow-md"
                    style={{ backgroundColor: item.color }}
                  >
                    <item.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-[#1f1712]">{item.title}</h3>
                  <p className="text-sm text-[#5e5045] leading-relaxed">{item.desc}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 3D BOUTIQUE RACK ─── */}
      <ScrollReveal>
        <BrassBoutiqueRack />
      </ScrollReveal>

      {/* ─── 3-STEP PROCESS ─── */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 max-w-6xl mx-auto">
        <ScrollReveal>
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs uppercase tracking-[0.22em] text-[#8b1e3f] font-semibold">
              Easy Process
            </span>
            <h2 className="mt-3 text-3xl sm:text-5xl font-bold text-[#1f1712]">
              Have a Design Photo on Your Phone?
            </h2>
            <p className="mt-3 text-base sm:text-lg text-[#5e5045]">
              You do not have to guess if we can make it. Check in 3 simple steps.
            </p>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 perspective-1200">
          {[
            {
              step: "01",
              title: "Upload Any Photo",
              desc: "Take a photo or upload a screenshot from WhatsApp, Instagram, or Pinterest.",
              icon: Camera,
              gradient: "from-[#8b1e3f] to-[#c0365e]",
            },
            {
              step: "02",
              title: "We Check & Quote",
              desc: "We check your photo and reply with whether we can stitch it, the price, and days needed.",
              icon: MessageCircle,
              gradient: "from-[#0f4c45] to-[#1a7a6e]",
            },
            {
              step: "03",
              title: "Stitch & Collect",
              desc: "Visit Sonia Botiq in Vizianagaram for measurements and collect your neatly finished outfit.",
              icon: CheckCircle2,
              gradient: "from-[#b8860b] to-[#d4a437]",
            },
          ].map((item, idx) => (
            <ScrollReveal key={item.step} animation="reveal-up" delay={idx * 150}>
              <div className="card-3d-hover group rounded-2xl brass-border-strong bg-white overflow-hidden shadow-sm hover:shadow-xl transition-shadow duration-500 h-full">
                <div
                  className={`bg-gradient-to-br ${item.gradient} p-5 flex items-center justify-between`}
                >
                  <span className="text-3xl font-bold text-white/30">{item.step}</span>
                  <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                    <item.icon className="w-5 h-5 text-white" />
                  </div>
                </div>
                <div className="p-6 space-y-2.5">
                  <h3 className="text-xl font-bold text-[#1f1712]">{item.title}</h3>
                  <p className="text-sm text-[#5e5045] leading-relaxed">{item.desc}</p>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/custom-check"
            className="group inline-flex items-center gap-2 rounded-2xl bg-[#0f4c45] hover:bg-[#0b3833] text-white font-bold px-7 py-4 text-sm transition-all shadow-xl hover:-translate-y-0.5"
          >
            <Sparkles className="w-5 h-5 text-[#f7df94]" />
            <span>Check If We Can Stitch Your Design</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </section>

      {/* ─── GALLERY SHOWCASE (Real Images) ─── */}
      <GalleryShowcase />

      {/* ─── INTERACTIVE PRICE ESTIMATOR ─── */}
      <ScrollReveal>
        <PriceEstimator />
      </ScrollReveal>

      {/* ─── CUSTOMER TESTIMONIALS ─── */}
      <TestimonialsCarousel />

      {/* ─── OUR SERVICES OVERVIEW ─── */}
      <section className="bg-[#f6efe2]/70 border-y border-[#b8860b]/20 py-16 sm:py-24 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <ScrollReveal>
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="text-xs uppercase tracking-[0.22em] text-[#8b1e3f] font-semibold">
                What We Do
              </span>
              <h2 className="mt-3 text-3xl sm:text-5xl font-bold text-[#1f1712]">
                All <span className="text-[#8b1e3f]">Stitching Services</span> Under One Roof
              </h2>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {[
              { name: "Blouse Stitching", price: "₹550+", emoji: "👗" },
              { name: "Maggam Work", price: "₹1,800+", emoji: "✨" },
              { name: "Computer Embroidery", price: "₹650+", emoji: "🧵" },
              { name: "Langa Voni Sets", price: "₹1,600+", emoji: "🌸" },
              { name: "Long Frocks & Gowns", price: "₹1,200+", emoji: "👘" },
              { name: "Material Tops & Kurtis", price: "₹500+", emoji: "👕" },
              { name: "Men's Shirts & Kurtas", price: "₹450+", emoji: "🎽" },
              { name: "Bridal Full Package", price: "₹4,500+", emoji: "💍" },
            ].map((service, idx) => (
              <ScrollReveal key={service.name} animation="reveal-scale" delay={idx * 80}>
                <Link
                  href={`/designs?category=${encodeURIComponent(service.name)}`}
                  className="card-3d-hover block rounded-2xl bg-white brass-border p-5 text-center shadow-sm hover:shadow-lg transition-shadow h-full"
                >
                  <div className="text-3xl mb-3">{service.emoji}</div>
                  <h3 className="text-sm sm:text-base font-bold text-[#1f1712]">{service.name}</h3>
                  <p className="mt-1 text-sm font-semibold text-[#8b1e3f]">{service.price}</p>
                </Link>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ─── MAP & VISIT US ─── */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 max-w-6xl mx-auto">
        <ScrollReveal>
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs uppercase tracking-[0.22em] text-[#8b1e3f] font-semibold">
              Visit Our Shop
            </span>
            <h2 className="mt-3 text-3xl sm:text-5xl font-bold text-[#1f1712]">
              Come to <span className="text-[#8b1e3f]">Vizianagaram</span>
            </h2>
          </div>
        </ScrollReveal>

        <ScrollReveal animation="reveal-scale">
          <div className="rounded-3xl brass-border-strong bg-white overflow-hidden shadow-xl grid grid-cols-1 md:grid-cols-2">
            <div className="p-8 sm:p-10 flex flex-col justify-center space-y-6">
              <div className="flex items-start gap-3">
                <MapPin className="w-6 h-6 text-[#8b1e3f] shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-lg font-bold text-[#1f1712]">SONIA BOTIQ</h3>
                  <p className="text-sm text-[#5e5045]">
                    Vizianagaram, Andhra Pradesh, India
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Clock className="w-6 h-6 text-[#b8860b] shrink-0" />
                <div>
                  <h3 className="text-lg font-bold text-[#1f1712]">Shop Timing</h3>
                  <p className="text-sm text-[#5e5045]">
                    Every day, 10:00 AM to 8:30 PM
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Phone className="w-6 h-6 text-[#0f4c45] shrink-0" />
                <div>
                  <h3 className="text-lg font-bold text-[#1f1712]">Call or WhatsApp</h3>
                  <p className="text-sm text-[#5e5045]">
                    <a href="tel:7989056532" className="font-semibold text-[#8b1e3f] hover:underline">
                      +91 7989056532
                    </a>
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <a
                  href="https://wa.me/917989056532?text=Hi%2C%20I%20saw%20your%20Sonia%20Botiq%20website%20and%20want%20to%20ask%20about%20stitching."
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0f4c45] hover:bg-[#0b3833] text-white font-bold px-5 py-3 text-sm transition shadow-md"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Chat on WhatsApp</span>
                </a>
                <Link
                  href="/book-call"
                  className="inline-flex items-center justify-center gap-2 rounded-xl brass-border-strong bg-white hover:bg-[#f6efe2] text-[#1f1712] font-bold px-5 py-3 text-sm transition"
                >
                  <PhoneCall className="w-4 h-4 text-[#8b1e3f]" />
                  <span>Book a Call</span>
                </Link>
              </div>
            </div>

            <div className="relative min-h-[300px] bg-gradient-to-br from-[#f6efe2] to-[#e8d8c0]">
              <img
                src="https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=700&h=500&fit=crop"
                alt="Tailoring shop interior"
                className="w-full h-full object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1f1712]/40 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/90 backdrop-blur-sm px-4 py-2 shadow-lg">
                  <MapPin className="w-4 h-4 text-[#8b1e3f]" />
                  <span className="text-xs font-semibold text-[#1f1712]">
                    Vizianagaram, Andhra Pradesh
                  </span>
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* ─── FINAL CTA BANNER ─── */}
      <ScrollReveal animation="reveal-scale">
        <section className="py-14 px-4 sm:px-6 max-w-5xl mx-auto">
          <div className="rounded-3xl bridal-banner-bg p-8 sm:p-12 text-center shadow-2xl relative overflow-hidden">
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-4 left-8 w-32 h-32 rounded-full bg-[#f7df94] blur-3xl" />
              <div className="absolute bottom-4 right-8 w-40 h-40 rounded-full bg-white blur-3xl" />
            </div>
            <div className="relative z-10">
              <h2 className="text-2xl sm:text-4xl font-bold text-white">
                Ready to Get Your Dream Outfit?
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#f6efe2]/90 max-w-xl mx-auto">
                Browse our designs, upload a photo, or just call us. We will take care of the rest
                and deliver a perfectly stitched outfit you will love.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link
                  href="/designs"
                  className="inline-flex items-center gap-2 rounded-2xl bg-[#f3dc8a] hover:bg-white text-[#1f1712] font-bold px-7 py-4 text-sm transition shadow-lg"
                >
                  <Search className="w-5 h-5" />
                  <span>Browse Designs</span>
                </Link>
                <a
                  href="tel:7989056532"
                  className="inline-flex items-center gap-2 rounded-2xl border-2 border-white/40 hover:bg-white/10 text-white font-bold px-7 py-4 text-sm transition"
                >
                  <PhoneCall className="w-5 h-5" />
                  <span>Call 7989056532</span>
                </a>
              </div>
            </div>
          </div>
        </section>
      </ScrollReveal>
    </div>
  );
}
