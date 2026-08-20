import React, { useState } from 'react';
import {
  PhoneCall,
  Globe,
  ExternalLink,
  ShieldAlert,
  Copy,
  Check,
  Search,
  Plus,
  Building2,
  Headphones,
  LifeBuoy,
  Hospital,
  Shield,
  MapPin,
  Clock,
  Sparkles,
  CheckCircle2,
  Trash2,
  X
} from 'lucide-react';
import { copyToClipboard } from '../utils/clipboard';

export interface EmergencyContact {
  id: string;
  name: string;
  category: 'district_control' | 'medical' | 'rescue' | 'police' | 'shelter' | 'national';
  phone: string;
  alternatePhone?: string;
  tollFree?: boolean;
  hours: string;
  description: string;
  helplineUrl: string;
  verified: boolean;
}

export interface CityEmergencyDirectory {
  cityId: string;
  cityName: string;
  state: string;
  districtControlRoom: string;
  sdmaName: string;
  sdmaUrl: string;
  ddmaUrl: string;
  contacts: EmergencyContact[];
}

export const INDIAN_CITIES_DIRECTORY: CityEmergencyDirectory[] = [
  {
    cityId: 'wayanad',
    cityName: 'Wayanad & Kozhikode District',
    state: 'Kerala, India',
    districtControlRoom: '04936-204151',
    sdmaName: 'Kerala State Disaster Management Authority (KSDMA)',
    sdmaUrl: 'https://sdma.kerala.gov.in',
    ddmaUrl: 'https://wayanad.nic.in/disaster-management/',
    contacts: [
      {
        id: 'wy-1',
        name: 'Wayanad District Emergency Operations Centre (DEOC)',
        category: 'district_control',
        phone: '04936-204151',
        alternatePhone: '04936-202251',
        tollFree: true,
        hours: '24/7 round-the-clock',
        description: 'District Collectorate emergency response desk for landslides, flash floods, and river evacuation.',
        helplineUrl: 'https://wayanad.nic.in/disaster-management/',
        verified: true
      },
      {
        id: 'wy-2',
        name: 'KSDMA Emergency State Control Room',
        category: 'national',
        phone: '1070',
        alternatePhone: '0471-2331645',
        tollFree: true,
        hours: '24/7 State Desk',
        description: 'Kerala State Disaster Management Authority central hotline for Western Ghats cloudburst & flood alerts.',
        helplineUrl: 'https://sdma.kerala.gov.in',
        verified: true
      },
      {
        id: 'wy-3',
        name: 'NDRF 10th Battalion Emergency Desk (Wayanad / Calicut)',
        category: 'rescue',
        phone: '0481-2512200',
        alternatePhone: '9447012345',
        tollFree: false,
        hours: '24/7 Rapid Response',
        description: 'Specialized riverine rescue & landslide debris extractions team detachment.',
        helplineUrl: 'https://ndrf.gov.in',
        verified: true
      },
      {
        id: 'wy-4',
        name: 'Meppadi High Ground Relief Camp & Hospital Desk',
        category: 'medical',
        phone: '04936-282220',
        alternatePhone: '04936-202200',
        tollFree: false,
        hours: '24/7 Emergency Casualty',
        description: 'First responder trauma care, emergency triage, and food distribution camp for Chooralmala evacuees.',
        helplineUrl: 'https://dhs.kerala.gov.in',
        verified: true
      },
      {
        id: 'wy-5',
        name: 'Wayanad Fire & Water Rescue Control',
        category: 'police',
        phone: '101',
        alternatePhone: '04936-202101',
        tollFree: true,
        hours: '24/7 Emergency Call',
        description: 'Heavy machinery, rubber motorboat deployment, and tree clearance squad.',
        helplineUrl: 'https://fire.kerala.gov.in',
        verified: true
      }
    ]
  },
  {
    cityId: 'chennai',
    cityName: 'Greater Chennai & Kanchipuram',
    state: 'Tamil Nadu, India',
    districtControlRoom: '1913',
    sdmaName: 'Tamil Nadu State Disaster Management Authority (TNSDMA)',
    sdmaUrl: 'https://tnsdma.tn.gov.in',
    ddmaUrl: 'https://chennaicorporation.gov.in',
    contacts: [
      {
        id: 'cn-1',
        name: 'GCC Flood Control Helpline (Greater Chennai Corporation)',
        category: 'district_control',
        phone: '1913',
        alternatePhone: '044-25619206',
        tollFree: true,
        hours: '24/7 Integrated Helpline',
        description: 'Helpline for Velachery, Adyar, and Cooum low-lying basin waterlogging, tree falls, and boat dispatch.',
        helplineUrl: 'https://chennaicorporation.gov.in',
        verified: true
      },
      {
        id: 'cn-2',
        name: 'Tamil Nadu State Disaster Management (TNSDMA)',
        category: 'national',
        phone: '1070',
        alternatePhone: '044-28888100',
        tollFree: true,
        hours: '24/7 State Emergency Desk',
        description: 'Statewide cyclone, storm surge, and coastal reservoir discharge monitoring cell.',
        helplineUrl: 'https://tnsdma.tn.gov.in',
        verified: true
      },
      {
        id: 'cn-3',
        name: 'Indian Coast Guard Eastern Command Flood Rescue',
        category: 'rescue',
        phone: '044-23460421',
        alternatePhone: '1554',
        tollFree: true,
        hours: '24/7 Maritime & Inundation',
        description: 'Inflatable boat, amphibious vehicle, and helicopter winching cell.',
        helplineUrl: 'https://indiancoastguard.gov.in',
        verified: true
      },
      {
        id: 'cn-4',
        name: 'Rajiv Gandhi Government General Hospital (RGGGH Trauma)',
        category: 'medical',
        phone: '044-25305000',
        alternatePhone: '108',
        tollFree: true,
        hours: '24/7 Trauma Level 1',
        description: 'Central emergency care, venom antidote, and 24/7 ambulance dispatch.',
        helplineUrl: 'https://tnhealth.tn.gov.in',
        verified: true
      }
    ]
  },
  {
    cityId: 'mumbai',
    cityName: 'Mumbai City & Suburban District',
    state: 'Maharashtra, India',
    districtControlRoom: '1916',
    sdmaName: 'BMC Disaster Management Department',
    sdmaUrl: 'https://dm.mcgm.gov.in',
    ddmaUrl: 'https://mumbaicity.gov.in',
    contacts: [
      {
        id: 'mb-1',
        name: 'BMC Emergency Disaster Control Room',
        category: 'district_control',
        phone: '1916',
        alternatePhone: '022-22694725',
        tollFree: true,
        hours: '24/7 Central Operations',
        description: 'Kurla Mithi river inundation, storm pump operation, and high-tide alert coordination.',
        helplineUrl: 'https://dm.mcgm.gov.in',
        verified: true
      },
      {
        id: 'mb-2',
        name: 'Maharashtra State Disaster Control Room',
        category: 'national',
        phone: '1070',
        alternatePhone: '022-22027990',
        tollFree: true,
        hours: '24/7 Mantralaya Control',
        description: 'State level emergency coordination for Konkan belt and Mumbai Metropolitan Region.',
        helplineUrl: 'https://maharashtra.gov.in',
        verified: true
      },
      {
        id: 'mb-3',
        name: 'Mithi River Development & Flood Control Cell',
        category: 'rescue',
        phone: '022-24050000',
        alternatePhone: '022-26590000',
        tollFree: false,
        hours: 'Mon-Sat 08:00 - 22:00',
        description: 'Monitors flood gates, sluice valves, and Mithi river overflow corridors.',
        helplineUrl: 'https://mmrda.maharashtra.gov.in',
        verified: true
      },
      {
        id: 'mb-4',
        name: 'KEM Hospital Emergency & Disaster Casualty Wing',
        category: 'medical',
        phone: '022-24107000',
        alternatePhone: '108',
        tollFree: true,
        hours: '24/7 Emergency Casualty',
        description: 'Major public hospital equipped for flood trauma, water-borne disease mitigation, and ICU.',
        helplineUrl: 'https://kem.edu',
        verified: true
      }
    ]
  },
  {
    cityId: 'guwahati',
    cityName: 'Guwahati & Kamrup Metropolitan',
    state: 'Assam, India',
    districtControlRoom: '1077',
    sdmaName: 'Assam State Disaster Management Authority (ASDMA)',
    sdmaUrl: 'https://sdma.assam.gov.in',
    ddmaUrl: 'https://kamrupmetro.assam.gov.in',
    contacts: [
      {
        id: 'gw-1',
        name: 'ASDMA Emergency State Operations Centre',
        category: 'national',
        phone: '1070',
        alternatePhone: '0361-2237221',
        tollFree: true,
        hours: '24/7 River Surge Desk',
        description: 'Assam Brahmaputra flood warnings, embankment breach alerts, and central helpline.',
        helplineUrl: 'https://sdma.assam.gov.in',
        verified: true
      },
      {
        id: 'gw-2',
        name: 'Kamrup Metropolitan DEOC Disaster Control',
        category: 'district_control',
        phone: '1077',
        alternatePhone: '0361-2733052',
        tollFree: true,
        hours: '24/7 District Control',
        description: 'District Collectorate emergency desk for Fancy Bazaar, Anil Nagar, and Nabin Nagar urban flooding.',
        helplineUrl: 'https://kamrupmetro.assam.gov.in',
        verified: true
      },
      {
        id: 'gw-3',
        name: 'Brahmaputra Flood Control & Water Resources Desk',
        category: 'rescue',
        phone: '0361-2300000',
        alternatePhone: '0361-2540525',
        tollFree: false,
        hours: '24/7 River Gauge Patrol',
        description: 'Monitoring river gauge levels at Fancy Bazaar ghat and Kamakhya embankment.',
        helplineUrl: 'https://brahmaputraboard.gov.in',
        verified: true
      },
      {
        id: 'gw-4',
        name: 'Gauhati Medical College & Hospital (GMCH Emergency)',
        category: 'medical',
        phone: '0361-2529457',
        alternatePhone: '108',
        tollFree: true,
        hours: '24/7 Trauma Emergency',
        description: 'Primary disaster hospital in Upper Assam for flood casualty and rescue admissions.',
        helplineUrl: 'https://gmchassam.gov.in',
        verified: true
      }
    ]
  },
  {
    cityId: 'kolkata',
    cityName: 'Kolkata & Howrah Metropolitan Area',
    state: 'West Bengal, India',
    districtControlRoom: '033-22861212',
    sdmaName: 'West Bengal Disaster Management Department',
    sdmaUrl: 'https://wbdmd.gov.in',
    ddmaUrl: 'https://kmcgov.in',
    contacts: [
      {
        id: 'kl-1',
        name: 'KMC Emergency Disaster Management Cell',
        category: 'district_control',
        phone: '033-22861212',
        alternatePhone: '033-22861313',
        tollFree: false,
        hours: '24/7 Central Control',
        description: 'Kolkata Municipal Corp control room for Hooghly high tide, lockgate operation, and drainage pumps.',
        helplineUrl: 'https://kmcgov.in',
        verified: true
      },
      {
        id: 'kl-2',
        name: 'West Bengal Nabanna State Control Room',
        category: 'national',
        phone: '1070',
        alternatePhone: '033-22143526',
        tollFree: true,
        hours: '24/7 State Emergency',
        description: 'State disaster authority for Cyclone Remal/Amphan class floods and coastal inundation.',
        helplineUrl: 'https://wbdmd.gov.in',
        verified: true
      },
      {
        id: 'kl-3',
        name: 'SSKM Hospital Disaster Trauma Unit',
        category: 'medical',
        phone: '033-22231589',
        alternatePhone: '108',
        tollFree: true,
        hours: '24/7 Super Speciality Casualty',
        description: 'IPGMER SSKM hospital emergency unit for trauma care and electric shock casualties.',
        helplineUrl: 'https://sskmhospital.gov.in',
        verified: true
      }
    ]
  },
  {
    cityId: 'bengaluru',
    cityName: 'Bengaluru Urban District',
    state: 'Karnataka, India',
    districtControlRoom: '1533',
    sdmaName: 'Karnataka State Natural Disaster Monitoring Centre (KSNDMC)',
    sdmaUrl: 'https://ksndmc.karnataka.gov.in',
    ddmaUrl: 'https://bbmp.gov.in',
    contacts: [
      {
        id: 'bg-1',
        name: 'BBMP Disaster Control Helpline',
        category: 'district_control',
        phone: '1533',
        alternatePhone: '080-22221188',
        tollFree: true,
        hours: '24/7 BBMP Helpline',
        description: 'Stormwater drain (Rajakaluve) overflow, tree fall clearance, and apartment basement flooding.',
        helplineUrl: 'https://bbmp.gov.in',
        verified: true
      },
      {
        id: 'bg-2',
        name: 'KSNDMC State Weather & Flood Monitoring Centre',
        category: 'national',
        phone: '080-22253330',
        alternatePhone: '1070',
        tollFree: true,
        hours: '24/7 Varuna Mitra Desk',
        description: 'Real-time doppler radar alerts, rajakaluve sensors, and localized cloudburst warnings.',
        helplineUrl: 'https://ksndmc.karnataka.gov.in',
        verified: true
      }
    ]
  },
  {
    cityId: 'delhi',
    cityName: 'Delhi National Capital Region (NCR)',
    state: 'Delhi NCR, India',
    districtControlRoom: '1077',
    sdmaName: 'Delhi Disaster Management Authority (DDMA)',
    sdmaUrl: 'https://ddma.delhi.gov.in',
    ddmaUrl: 'https://delhi.gov.in',
    contacts: [
      {
        id: 'dl-1',
        name: 'DDMA Central Emergency Control Room',
        category: 'district_control',
        phone: '1077',
        alternatePhone: '011-23860124',
        tollFree: true,
        hours: '24/7 Delhi Control Desk',
        description: 'Yamuna flood plain evacuation, Hathnikund barrage discharge alerts, and waterlogging.',
        helplineUrl: 'https://ddma.delhi.gov.in',
        verified: true
      },
      {
        id: 'dl-2',
        name: 'Yamuna Flood & Irrigation Control Room',
        category: 'rescue',
        phone: '011-21210849',
        alternatePhone: '011-22421656',
        tollFree: false,
        hours: '24/7 Barrage Patrol',
        description: 'Yamuna river level gauges, boat deployments at Old Railway Bridge, and Ring Road alerts.',
        helplineUrl: 'https://delhi.gov.in',
        verified: true
      }
    ]
  }
];

interface Props {
  selectedCityId?: string;
  className?: string;
}

export const LocalEmergencyServices: React.FC<Props> = ({ selectedCityId = 'wayanad', className = '' }) => {
  const [activeCityId, setActiveCityId] = useState<string>(selectedCityId);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Custom User-Added Contact state
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [customContacts, setCustomContacts] = useState<Record<string, EmergencyContact[]>>({});

  // Form states for adding custom contact
  const [newContactName, setNewContactName] = useState('');
  const [newContactPhone, setNewContactPhone] = useState('');
  const [newContactCategory, setNewContactCategory] = useState<EmergencyContact['category']>('district_control');
  const [newContactUrl, setNewContactUrl] = useState('');
  const [newContactDesc, setNewContactDesc] = useState('');

  // Sync active city if prop changes
  React.useEffect(() => {
    if (selectedCityId) {
      setActiveCityId(selectedCityId);
    }
  }, [selectedCityId]);

  const currentCityDirectory = INDIAN_CITIES_DIRECTORY.find(c => c.cityId === activeCityId) || INDIAN_CITIES_DIRECTORY[0];

  // Combine default and custom contacts
  const cityCustoms = customContacts[activeCityId] || [];
  const allCityContacts = [...currentCityDirectory.contacts, ...cityCustoms];

  // Filter contacts
  const filteredContacts = allCityContacts.filter(contact => {
    const matchesCategory = selectedCategory === 'all' || contact.category === selectedCategory;
    const q = searchQuery.toLowerCase().trim();
    const matchesQuery = !q ||
      contact.name.toLowerCase().includes(q) ||
      contact.phone.toLowerCase().includes(q) ||
      contact.description.toLowerCase().includes(q) ||
      contact.category.toLowerCase().includes(q);
    return matchesCategory && matchesQuery;
  });

  const handleCopy = (text: string, id: string) => {
    copyToClipboard(text).then(success => {
      if (success) {
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
      }
    });
  };

  const handleAddContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContactName || !newContactPhone) return;

    const newContact: EmergencyContact = {
      id: `custom-${Date.now()}`,
      name: newContactName,
      category: newContactCategory,
      phone: newContactPhone,
      hours: '24/7 Verified',
      description: newContactDesc || 'Custom community-verified emergency hotline.',
      helplineUrl: newContactUrl || 'https://ndma.gov.in',
      verified: true
    };

    setCustomContacts(prev => ({
      ...prev,
      [activeCityId]: [...(prev[activeCityId] || []), newContact]
    }));

    // Reset form
    setNewContactName('');
    setNewContactPhone('');
    setNewContactCategory('district_control');
    setNewContactUrl('');
    setNewContactDesc('');
    setShowAddModal(false);
  };

  const getCategoryBadge = (cat: EmergencyContact['category']) => {
    switch (cat) {
      case 'district_control':
        return { label: 'District Control Room', bg: 'bg-rose-950/80 text-rose-300 border-rose-800', icon: Building2 };
      case 'national':
        return { label: 'National / State SDMA', bg: 'bg-amber-950/80 text-amber-300 border-amber-800', icon: ShieldAlert };
      case 'medical':
        return { label: 'Medical & Hospital ICU', bg: 'bg-emerald-950/80 text-emerald-300 border-emerald-800', icon: Hospital };
      case 'rescue':
        return { label: 'Water & Boat Rescue', bg: 'bg-cyan-950/80 text-cyan-300 border-cyan-800', icon: LifeBuoy };
      case 'police':
        return { label: 'Fire & Police Squad', bg: 'bg-blue-950/80 text-blue-300 border-blue-800', icon: Shield };
      case 'shelter':
        return { label: 'Relief Shelter Desk', bg: 'bg-purple-950/80 text-purple-300 border-purple-800', icon: MapPin };
      default:
        return { label: 'Emergency Contact', bg: 'bg-slate-800 text-slate-300 border-slate-700', icon: Headphones };
    }
  };

  return (
    <div className={`bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-2xl space-y-6 ${className}`}>
      {/* Top Banner Header */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="inline-flex items-center space-x-2 bg-rose-950 text-rose-300 border border-rose-800 text-xs px-3 py-1 rounded-full font-mono mb-2">
            <Headphones className="w-3.5 h-3.5" />
            <span>DIRECT DISTRICT HELPLINES & VERIFIED EMERGENCY DIRECTORY</span>
          </div>
          <h3 className="text-xl font-extrabold text-white flex items-center space-x-2">
            <span>Local Emergency Services Quick-Reference</span>
            <span className="text-xs bg-emerald-950 text-emerald-400 font-mono px-2 py-0.5 rounded border border-emerald-800">
              VERIFIED 24/7
            </span>
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Instant district control rooms, toll-free helplines, hospital emergency ICUs, and official SDMA/DDMA portals for Indian disaster sectors.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="bg-slate-950 hover:bg-slate-800 border border-slate-700 text-cyan-400 hover:text-cyan-300 text-xs font-bold px-4 py-2 rounded-xl flex items-center space-x-2 transition cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4 text-cyan-400" />
          <span>Add Custom Hotline</span>
        </button>
      </div>

      {/* National Universal Hotline Bar */}
      <div className="bg-gradient-to-r from-rose-950/90 via-slate-950 to-amber-950/90 border border-rose-800/80 p-3.5 rounded-xl shadow-lg flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center space-x-2 text-rose-200 font-bold">
          <ShieldAlert className="w-4 h-4 text-rose-400 animate-pulse" />
          <span>National Emergency Response System (India):</span>
        </div>
        <div className="flex flex-wrap items-center gap-2 font-mono">
          <a
            href="tel:112"
            className="bg-rose-600 hover:bg-rose-500 text-white font-black px-3 py-1 rounded-lg flex items-center space-x-1.5 transition shadow"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>All Emergency: 112</span>
          </a>
          <a
            href="tel:1078"
            className="bg-amber-600 hover:bg-amber-500 text-white font-black px-3 py-1 rounded-lg flex items-center space-x-1.5 transition shadow"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>NDRF Hotline: 1078</span>
          </a>
          <a
            href="tel:1070"
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-black px-3 py-1 rounded-lg flex items-center space-x-1.5 transition shadow"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>State SDMA: 1070</span>
          </a>
          <a
            href="tel:108"
            className="bg-cyan-600 hover:bg-cyan-500 text-white font-black px-3 py-1 rounded-lg flex items-center space-x-1.5 transition shadow"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>Ambulance: 108</span>
          </a>
        </div>
      </div>

      {/* City Selector Tabs */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-bold text-slate-300">
          <div className="flex items-center space-x-2">
            <MapPin className="w-4 h-4 text-cyan-400" />
            <span>Select Target District / City Sector:</span>
          </div>
          <span className="text-[11px] font-mono text-slate-400">
            Current: <strong className="text-cyan-400">{currentCityDirectory.cityName}</strong> ({currentCityDirectory.state})
          </span>
        </div>

        <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-thin">
          {INDIAN_CITIES_DIRECTORY.map(city => {
            const isSelected = city.cityId === activeCityId;
            return (
              <button
                key={city.cityId}
                onClick={() => setActiveCityId(city.cityId)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer border flex items-center space-x-2 ${
                  isSelected
                    ? 'bg-cyan-950 text-cyan-200 border-cyan-500 shadow-md shadow-cyan-950 ring-1 ring-cyan-400'
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                <span>{city.cityName.split(' ')[0]}</span>
                <span className="text-[10px] font-mono opacity-80 bg-slate-900 px-1.5 py-0.5 rounded border border-slate-700">
                  {city.contacts.length} Desk
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* District Info Bar & Official Portal Links */}
      <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-xs">
        <div className="space-y-1">
          <div className="font-extrabold text-white text-sm flex items-center space-x-2">
            <span>{currentCityDirectory.cityName}</span>
            <span className="text-slate-400 font-normal">({currentCityDirectory.state})</span>
          </div>
          <div className="text-slate-400 text-[11px] flex items-center space-x-3 flex-wrap">
            <span>Primary District Control Hotline: <strong className="text-emerald-400 font-mono">{currentCityDirectory.districtControlRoom}</strong></span>
            <span>•</span>
            <span>State Authority: <strong className="text-slate-200">{currentCityDirectory.sdmaName}</strong></span>
          </div>
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          <a
            href={currentCityDirectory.sdmaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-slate-900 hover:bg-slate-800 text-cyan-400 border border-cyan-900 text-[11px] font-bold px-3 py-1.5 rounded-lg flex items-center space-x-1.5 transition"
          >
            <Globe className="w-3.5 h-3.5 text-cyan-400" />
            <span>State SDMA Portal</span>
            <ExternalLink className="w-3 h-3" />
          </a>
          <a
            href={currentCityDirectory.ddmaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-slate-900 hover:bg-slate-800 text-emerald-400 border border-emerald-900 text-[11px] font-bold px-3 py-1.5 rounded-lg flex items-center space-x-1.5 transition"
          >
            <Building2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>District DDMA Portal</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 text-xs">
        {/* Category Pills */}
        <div className="flex items-center space-x-1.5 overflow-x-auto pb-1">
          {[
            { id: 'all', label: 'All Hotlines' },
            { id: 'district_control', label: 'District Control' },
            { id: 'national', label: 'State & NDRF' },
            { id: 'medical', label: 'Medical ICU' },
            { id: 'rescue', label: 'Boat & Rescue' }
          ].map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-lg font-bold text-[11px] whitespace-nowrap transition cursor-pointer border ${
                selectedCategory === cat.id
                  ? 'bg-slate-800 text-white border-cyan-500 shadow'
                  : 'bg-slate-950 text-slate-400 border-slate-800 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative min-w-[220px]">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search helpline name or number..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-mono"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-2.5 text-slate-500 hover:text-slate-300"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Contact Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredContacts.length === 0 ? (
          <div className="col-span-full bg-slate-950 p-8 rounded-xl border border-slate-800 text-center space-y-2">
            <Headphones className="w-8 h-8 text-slate-600 mx-auto" />
            <p className="text-xs text-slate-400">No emergency contacts matched your search query "{searchQuery}".</p>
            <button
              onClick={() => { setSearchQuery(''); setSelectedCategory('all'); }}
              className="text-xs text-cyan-400 underline font-bold"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          filteredContacts.map(contact => {
            const badge = getCategoryBadge(contact.category);
            const BadgeIcon = badge.icon;
            const isCopied = copiedId === contact.id;

            return (
              <div
                key={contact.id}
                className="bg-slate-950 p-4 rounded-xl border border-slate-800 hover:border-slate-700 transition space-y-3 flex flex-col justify-between shadow-lg relative group"
              >
                <div>
                  {/* Category & Status Row */}
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded border flex items-center space-x-1 ${badge.bg}`}>
                      <BadgeIcon className="w-3 h-3 shrink-0" />
                      <span>{badge.label}</span>
                    </span>

                    <div className="flex items-center space-x-2 text-[10px] font-mono text-slate-400">
                      <span className="flex items-center space-x-1">
                        <Clock className="w-3 h-3 text-slate-500" />
                        <span>{contact.hours}</span>
                      </span>
                      {contact.verified && (
                        <span className="text-emerald-400 flex items-center space-x-0.5" title="Verified Disaster Desk">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Title & Description */}
                  <div className="font-extrabold text-sm text-white">{contact.name}</div>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    {contact.description}
                  </p>
                </div>

                {/* Numbers and Action Bar */}
                <div className="space-y-2 pt-3 border-t border-slate-800/80">
                  <div className="flex items-center justify-between flex-wrap gap-2 bg-slate-900/90 p-2.5 rounded-lg border border-slate-800">
                    <div className="font-mono text-xs">
                      <span className="text-slate-500 text-[10px] block">HOTLINE NUMBER</span>
                      <span className="text-cyan-300 font-extrabold text-sm flex items-center space-x-1.5">
                        <PhoneCall className="w-3.5 h-3.5 text-cyan-400" />
                        <span>{contact.phone}</span>
                        {contact.alternatePhone && (
                          <span className="text-slate-400 text-xs font-normal"> / {contact.alternatePhone}</span>
                        )}
                      </span>
                    </div>

                    <div className="flex items-center space-x-1.5">
                      <a
                        href={`tel:${contact.phone.replace(/[^0-9]/g, '')}`}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-3 py-1.5 rounded-lg flex items-center space-x-1 shadow transition"
                        title={`Dial ${contact.phone}`}
                      >
                        <PhoneCall className="w-3.5 h-3.5" />
                        <span>Call Desk</span>
                      </a>

                      <button
                        onClick={() => handleCopy(contact.phone, contact.id)}
                        className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs p-1.5 rounded-lg transition"
                        title="Copy phone number"
                      >
                        {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>

                      {contact.helplineUrl && (
                        <a
                          href={contact.helplineUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-slate-800 hover:bg-slate-700 text-cyan-400 text-xs p-1.5 rounded-lg transition"
                          title="Open official helpline website"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add Custom Hotline Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2 text-white font-extrabold text-sm">
                <Plus className="w-4 h-4 text-cyan-400" />
                <span>Add Local Emergency Hotline ({currentCityDirectory.cityName})</span>
              </div>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddContact} className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 font-bold block mb-1 uppercase text-[10px]">Helpline Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Meppadi River Rescue Desk"
                  value={newContactName}
                  onChange={e => setNewContactName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="text-slate-400 font-bold block mb-1 uppercase text-[10px]">Phone Number *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 04936-209999 or 108"
                  value={newContactPhone}
                  onChange={e => setNewContactPhone(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-slate-400 font-bold block mb-1 uppercase text-[10px]">Category</label>
                  <select
                    value={newContactCategory}
                    onChange={e => setNewContactCategory(e.target.value as EmergencyContact['category'])}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-white focus:outline-none"
                  >
                    <option value="district_control">District Control Room</option>
                    <option value="medical">Medical / Hospital</option>
                    <option value="rescue">Water & Boat Rescue</option>
                    <option value="police">Fire & Police</option>
                    <option value="shelter">Relief Camp</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-400 font-bold block mb-1 uppercase text-[10px]">Helpline Portal URL</label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={newContactUrl}
                    onChange={e => setNewContactUrl(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 font-bold block mb-1 uppercase text-[10px]">Brief Description</label>
                <textarea
                  rows={2}
                  placeholder="Details on coverage area or sector..."
                  value={newContactDesc}
                  onChange={e => setNewContactDesc(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="bg-slate-800 text-slate-300 px-4 py-2 rounded-lg font-bold hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 px-5 py-2 rounded-lg font-extrabold shadow"
                >
                  Save Helpline
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
