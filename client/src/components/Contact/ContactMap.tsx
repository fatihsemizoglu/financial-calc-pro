import { motion } from 'framer-motion';
import { MapPin, Navigation } from 'lucide-react';

interface ContactMapProps {
  address?: string;
  contactAddress?: string;
}

export function ContactMap({ address, contactAddress = 'İstanbul, Türkiye' }: ContactMapProps) {
  const displayAddress = address || contactAddress;
  const encodedAddress = encodeURIComponent(displayAddress);

  // Google Maps embed with API key
  const mapUrl = `https://www.google.com/maps/embed/v1/place?key=AIzaSyAOVYRIgupAurZup5y1PRh8Ismb1A3lLao&q=${encodedAddress}&zoom=12`;

  return (
    <section id="map" className="relative py-16">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="max-w-5xl mx-auto"
        >
          <div className="bg-white rounded-3xl overflow-hidden shadow-2xl border border-slate-100">
            {/* Map Header */}
            <div className="bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/20 backdrop-blur-sm rounded-xl">
                  <MapPin className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Konumuz</h3>
                  <p className="text-white/80 text-sm">{displayAddress}</p>
                </div>
              </div>
            </div>

            {/* Google Maps Embed */}
            <div className="relative h-[400px] bg-slate-100">
              <iframe
                src={mapUrl}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                title="Konum Haritası"
                className="grayscale hover:grayscale-0 transition-all duration-500"
              />

              {/* Map Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/20 via-transparent to-transparent pointer-events-none" />
            </div>

            {/* Quick Actions */}
            <div className="p-4 bg-slate-50 border-t border-slate-100">
              <div className="flex flex-wrap gap-4 justify-center">
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${encodedAddress}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-white rounded-xl shadow-sm hover:shadow-md transition-all font-medium text-slate-900 hover:gap-3"
                >
                  <Navigation className="h-4 w-4 text-emerald-600" />
                  Yol Tarifi Al
                </a>

                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodedAddress}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-white rounded-xl shadow-sm hover:shadow-md transition-all font-medium text-slate-900 hover:gap-3"
                >
                  <MapPin className="h-4 w-4 text-blue-600" />
                  Haritada Göster
                </a>

                <a
                  href={`https://maps.apple.com/?q=${encodedAddress}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-white rounded-xl shadow-sm hover:shadow-md transition-all font-medium text-slate-900 hover:gap-3"
                >
                  <MapPin className="h-4 w-4 text-purple-600" />
                  Apple Maps
                </a>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
