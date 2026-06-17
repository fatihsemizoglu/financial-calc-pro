import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Clock, type LucideIcon } from 'lucide-react';
import { Link } from 'wouter';
import { useQuery } from '@tanstack/react-query';

interface ContactMethod {
  icon: LucideIcon;
  title: string;
  description: string;
  value: string;
  href: string;
  color: string;
  bgColor: string;
  hoverColor: string;
  isWorkingHours?: boolean;
}

interface ContactMethodsProps {
  contactPhone?: string;
  contactEmail?: string;
  contactAddress?: string;
}

export function ContactMethods({
  contactPhone: propPhone,
  contactEmail: propEmail,
  contactAddress: propAddress,
}: ContactMethodsProps) {
  // Fetch settings from server
  const { data: settings } = useQuery<any>({
    queryKey: ['/api/settings'],
  });

  // Use props if provided, otherwise use settings from API, otherwise defaults
  const contactPhone = propPhone || settings?.contactPhone || '0850 200 0532';
  const contactEmail = propEmail || settings?.contactEmail || 'destek@financialcalcpro.com';
  const contactAddress = propAddress || settings?.contactAddress || 'İstanbul, Türkiye';

  const contactMethods: ContactMethod[] = [
    {
      icon: Clock,
      title: 'Çalışma Saatleri',
      description: 'Bizimle iletişime geçebileceğiniz saatler',
      value: 'Pazartesi - Cuma: 09:00 - 18:00\nCumartesi: 10:00 - 14:00',
      href: '#',
      color: 'from-amber-500 to-orange-500',
      bgColor: 'bg-amber-100',
      hoverColor: 'hover:border-amber-300',
      isWorkingHours: true,
    },
    {
      icon: Phone,
      title: 'Telefon',
      description: 'Hızlı destek için arayın',
      value: contactPhone,
      href: `tel:${contactPhone.replace(/\s/g, '')}`,
      color: 'from-green-500 to-emerald-500',
      bgColor: 'bg-green-100',
      hoverColor: 'hover:border-green-300',
    },
    {
      icon: Mail,
      title: 'E-posta',
      description: 'Detaylı sorularınız için',
      value: contactEmail,
      href: `mailto:${contactEmail}`,
      color: 'from-blue-500 to-cyan-500',
      bgColor: 'bg-blue-100',
      hoverColor: 'hover:border-blue-300',
    },
    {
      icon: MapPin,
      title: 'Adres',
      description: 'Ziyaret edin',
      value: contactAddress,
      href: '#map',
      color: 'from-purple-500 to-violet-500',
      bgColor: 'bg-purple-100',
      hoverColor: 'hover:border-purple-300',
    },
  ];

  // Safe access to first element since we know the array has 4 elements
  const workingHours = contactMethods[0]!;
  const otherMethods = contactMethods.slice(1);
  const WorkingHoursIcon = workingHours.icon;

  return (
    <section className="relative py-10">
      <div className="container mx-auto px-4">
        {/* Row 1: Çalışma Saatleri - Full Width */}
        <motion.div
          className="mb-6 max-w-5xl mx-auto"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="bg-gradient-to-br from-amber-50 via-white to-orange-50/30 backdrop-blur-xl rounded-3xl p-8 border-2 border-amber-200/50 shadow-xl hover:shadow-2xl transition-all">
            <div className="flex flex-col md:flex-row gap-6 items-start">
              <div
                className={`w-16 h-16 ${workingHours.bgColor} rounded-2xl flex items-center justify-center flex-shrink-0`}
              >
                <div className={`bg-gradient-to-br ${workingHours.color} p-4 rounded-xl shadow-lg`}>
                  <WorkingHoursIcon className="h-8 w-8 text-white" />
                </div>
              </div>
              <div className="flex-1">
                <h3 className="text-2xl font-bold text-slate-900 mb-2">{workingHours.title}</h3>
                <p className="text-slate-500 text-base mb-4">{workingHours.description}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {workingHours.value.split('\n').map((line, i) => {
                    const [day, time] = line.split(': ');
                    return (
                      <div key={i} className="flex items-center gap-3 bg-white/60 rounded-xl p-3">
                        <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                          <Clock className="h-5 w-5 text-amber-600" />
                        </div>
                        <div>
                          <p className="text-sm text-slate-500">{day}</p>
                          <p className="text-slate-800 font-semibold">{time}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Row 2: Phone, Email, Address - 3 Columns */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {otherMethods.map((method, index) => {
            const IconComponent = method.icon;
            return (
              <motion.div
                key={method.title}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 + index * 0.1 }}
              >
                <Link href={method.href}>
                  <motion.div
                    whileHover={{ y: -5, scale: 1.02 }}
                    transition={{ type: 'spring', stiffness: 300 }}
                    className={`bg-white/80 backdrop-blur-xl rounded-2xl p-6 border-2 border-transparent ${method.hoverColor} shadow-lg hover:shadow-xl transition-all cursor-pointer h-full`}
                  >
                    <div
                      className={`w-14 h-14 ${method.bgColor} rounded-2xl flex items-center justify-center mb-4`}
                    >
                      <div className={`bg-gradient-to-br ${method.color} p-3 rounded-xl shadow-lg`}>
                        <IconComponent className="h-6 w-6 text-white" />
                      </div>
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2">{method.title}</h3>
                    <p className="text-slate-500 text-sm mb-3">{method.description}</p>
                    <p className="text-slate-700 font-medium">{method.value}</p>
                  </motion.div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
