import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Camera, Sun, Moon, Lock, User, Shield, ShieldAlert, Download,
  Check, X, ChevronLeft, ChevronRight, Phone, MapPin, MessageCircle,
  Sparkles, Award, Image as ImageIcon, FolderPlus, Trash2, Plus,
  RefreshCw, Edit3, Eye, EyeOff, LogOut, Instagram, Mail, Calendar,
  CheckCircle2, AlertTriangle, ExternalLink, Upload, Star, Sliders
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, doc, setDoc, onSnapshot, collection } from 'firebase/firestore';

// --- FIREBASE INITIALIZATION (Safe Fallback if env vars absent) ---
let db = null;
let auth = null;
let appId = 'ishu-digital-photo-studio';
try {
  if (typeof __firebase_config !== 'undefined' && __firebase_config) {
    const firebaseConfig = JSON.parse(__firebase_config);
    const app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    appId = typeof __app_id !== 'undefined' ? __app_id : 'ishu-digital-photo-studio';
  }
} catch (err) {
  console.warn('Firebase running in offline/demo state mode:', err);
}

// --- INITIAL CURATED STUDIO DATA (Pre-seeded luxury photography) ---
const INITIAL_SITE_CONFIG = {
  studioName: 'ISHU DIGITAL PHOTO STUDIO',
  ownerName: 'Rakesh Kumar',
  tagline: 'Aapke Khaas Palon ko Hamesha ke Liye Qaid Karein',
  subTagline: 'Luxury Wedding, Pre-Wedding & Editorial Fine Art Photography in Rewari, Haryana',
  aboutStory:
    'Namaste! Main Rakesh Kumar hoon, Ishu Digital Photo Studio ka founder. Village Tihara, Rewari (Haryana) se shuru hua hamara safar pichhle kai saalon se hazaaron parivaaron ki khushiyon, shaadi ke pavitra bandhan, aur zindagi ke sabse haseen lamhon ko ek royal aur artistic andaaz mein qaid kar raha hai. Hamare liye photography sirf tasveerein khinchna nahi, balki har ek emotion ko aane wali peedhiyon ke liye zinda rakhna hai.',
  address: 'Village Tihara, Rewari, Haryana (123501)',
  phones: ['9991385617', '9306140079'],
  whatsappNumber: '919991385617',
  heroSlides: [
    {
      url: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1920&q=85',
      title: 'Royal Indian Weddings',
      subtitle: 'Timeless elegance & candid emotions'
    },
    {
      url: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1920&q=85',
      title: 'Cinematic Pre-Weddings',
      subtitle: 'Romantic storytelling across iconic landscapes'
    },
    {
      url: 'https://images.unsplash.com/photo-1606216794074-735e91aa2c92?auto=format&fit=crop&w=1920&q=85',
      title: 'Fine Art Portraits',
      subtitle: 'Grace, poise, and heirloom quality'
    }
  ]
};

const INITIAL_PORTFOLIO = [
  {
    id: 'p1',
    title: 'Aarav & Meera — Royal Palace Vows',
    category: 'Weddings',
    featured: true,
    url: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1400&q=85'
  },
  {
    id: 'p2',
    title: 'Golden Hour Serenity',
    category: 'Pre-Wedding',
    featured: true,
    url: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1400&q=85'
  },
  {
    id: 'p3',
    title: 'Bridal Grace & Heritage',
    category: 'Portraits',
    featured: true,
    url: 'https://images.unsplash.com/photo-1606216794074-735e91aa2c92?auto=format&fit=crop&w=1400&q=85'
  },
  {
    id: 'p4',
    title: 'Sacred Fire & Blessings',
    category: 'Weddings',
    featured: true,
    url: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1400&q=85'
  },
  {
    id: 'p5',
    title: 'Sunset Silhouettes in Jaipur',
    category: 'Pre-Wedding',
    featured: false,
    url: 'https://images.unsplash.com/photo-1529636798458-92182e662485?auto=format&fit=crop&w=1400&q=85'
  },
  {
    id: 'p6',
    title: 'Grand Sangeet Evening',
    category: 'Events',
    featured: true,
    url: 'https://images.unsplash.com/photo-1469371670807-013ccf25f16a?auto=format&fit=crop&w=1400&q=85'
  },
  {
    id: 'p7',
    title: 'Timeless Groom Portrait',
    category: 'Portraits',
    featured: false,
    url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1400&q=85'
  },
  {
    id: 'p8',
    title: 'Celebration of Lights & Joy',
    category: 'Events',
    featured: true,
    url: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1400&q=85'
  }
];

const INITIAL_PACKAGES = [
  {
    id: 'pkg-basic',
    name: 'Basic',
    tagline: 'Intimate Celebrations & Portraits',
    price: '₹25,000',
    hours: '6 Hours Full Coverage',
    editedPhotos: '150 High-Res Edited Photos',
    albumDetails: '20-Page Velvet Matte Coffee Table Book + Online Cloud Gallery',
    popular: false,
    features: [
      '1 Lead Photographer (Rakesh Kumar Team)',
      '6 Hours Continuous Event Coverage',
      '150 Color-Graded & Retouched HD Photos',
      '20-Page Premium Matte Album',
      'Private Password-Protected Client Gallery'
    ]
  },
  {
    id: 'pkg-standard',
    name: 'Standard',
    tagline: 'Complete Wedding Story',
    price: '₹55,000',
    hours: '2 Days (Up to 16 Hours Coverage)',
    editedPhotos: '400 High-Res Edited Photos',
    albumDetails: '40-Page Italian Leather Luxury Canvera Album + Mini Parent Book',
    popular: true,
    features: [
      'Candid + Traditional Photography Duo',
      'Full 2-Day Wedding & Haldi/Mehendi Coverage',
      '400 Master Retouched HD Images',
      '40-Page Italian Leather Luxury Album',
      'Cinematic Highlight Teaser (3 Mins)',
      'Private Anti-Screenshot Client Gallery'
    ]
  },
  {
    id: 'pkg-premium',
    name: 'Premium',
    tagline: 'Royal Heritage & Cinematic Production',
    price: '₹95,000',
    hours: '3 Days Unlimited Coverage + Drone',
    editedPhotos: '800+ Master Edited HD Photos',
    albumDetails: '60-Page Acrylic Royal Box Album + 2 Family Albums + Custom USB',
    popular: false,
    features: [
      'Rakesh Kumar Lead Direction + 4-Member Crew',
      '4K Drone Aerial Cinematography Included',
      'Complimentary Pre-Wedding Shoot Session',
      '800+ Fine-Art Retouched HD Images',
      '60-Page Acrylic Royal Box Album Set',
      'Full-Length Wedding Film + Instagram Reels'
    ]
  }
];

const INITIAL_TESTIMONIALS = [
  {
    id: 't1',
    name: 'Vikram & Priya Yadav',
    location: 'Rewari, Haryana',
    event: 'Royal Wedding',
    quote:
      'Rakesh ji aur Ishu Digital Photo Studio ki team ne hamari shaadi ke har ek pal ko itne khoobsurat tareeke se qaid kiya ki album dekhte hi aankhein bhar aati hain. Quality aur behavior dono lajawab hain!'
  },
  {
    id: 't2',
    name: 'Ankit Sharma',
    location: 'Gurugram / Tihara',
    event: 'Pre-Wedding & Engagement',
    quote:
      'Unki lighting sense aur candid angles kisi international studio se kam nahi hain. Private client gallery feature aur HD quality ne hamare poore parivaar ko impress kar diya.'
  },
  {
    id: 't3',
    name: 'Neha & Rohit Rao',
    location: 'Narnaul, Haryana',
    event: 'Wedding & Reception',
    quote:
      'Best photography studio in Rewari region! Time par delivery, crystal clear 4K photos, aur Rakesh Kumar ji ka personal guidance har pose mein bahut madadgar raha.'
  }
];

const INITIAL_CLIENTS = [
  {
    id: 'client-demo-1',
    clientId: 'client01',
    password: 'ishu2026',
    clientName: 'Rohan & Simran',
    folderName: 'Rohan & Simran Royal Wedding — Tihara',
    eventDate: '2026-11-18',
    maxDownloads: 30,
    downloadedPhotoIds: [],
    photos: [
      {
        id: 'cp-1',
        title: 'The Royal Entrance',
        url: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1600&q=90'
      },
      {
        id: 'cp-2',
        title: 'Golden Varmala Moment',
        url: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1600&q=90'
      },
      {
        id: 'cp-3',
        title: 'Bridal Veil Portrait',
        url: 'https://images.unsplash.com/photo-1606216794074-735e91aa2c92?auto=format&fit=crop&w=1600&q=90'
      },
      {
        id: 'cp-4',
        title: 'Sunset Romance',
        url: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1600&q=90'
      },
      {
        id: 'cp-5',
        title: 'Evening Celebration',
        url: 'https://images.unsplash.com/photo-1469371670807-013ccf25f16a?auto=format&fit=crop&w=1600&q=90'
      },
      {
        id: 'cp-6',
        title: 'Forever Together',
        url: 'https://images.unsplash.com/photo-1529636798458-92182e662485?auto=format&fit=crop&w=1600&q=90'
      }
    ]
  }
];

export default function App() {
  // --- THEME & NAVIGATION STATE ---
  const [darkMode, setDarkMode] = useState(true);
  const [activeView, setActiveView] = useState('home'); // 'home' | 'client-gallery' | 'admin'
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState(null);

  // --- PERSISTENT STUDIO STATE ---
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [siteConfig, setSiteConfig] = useState(INITIAL_SITE_CONFIG);
  const [portfolio, setPortfolio] = useState(INITIAL_PORTFOLIO);
  const [packages, setPackages] = useState(INITIAL_PACKAGES);
  const [clients, setClients] = useState(INITIAL_CLIENTS);
  const [inquiries, setInquiries] = useState([
    {
      id: 'inq-1',
      name: 'Deepak Yadav',
      phone: '9812345678',
      eventDate: '2026-12-28',
      eventType: 'Wedding (Standard Package)',
      location: 'Rewari, Haryana',
      createdAt: '2026-12-20'
    }
  ]);

  // --- HERO & PUBLIC GALLERY STATE ---
  const [heroIndex, setHeroIndex] = useState(0);
  const [portfolioCategory, setPortfolioCategory] = useState('All');
  const [publicLightboxPhoto, setPublicLightboxPhoto] = useState(null);

  // --- INQUIRY FORM STATE ---
  const [inquiryForm, setInquiryForm] = useState({
    name: '',
    phone: '',
    eventDate: '',
    eventType: 'Wedding',
    location: ''
  });

  // --- CLIENT AUTH & PRIVATE GALLERY STATE ---
  const [clientLoginModalOpen, setClientLoginModalOpen] = useState(false);
  const [clientCreds, setClientCreds] = useState({ clientId: '', password: '' });
  const [clientLoginError, setClientLoginError] = useState('');
  const [loggedInClientId, setLoggedInClientId] = useState(null);
  const [privateLightboxIndex, setPrivateLightboxIndex] = useState(null);
  const [downloadingPhotoId, setDownloadingPhotoId] = useState(null);

  // --- ANTI-SCREENSHOT & SECURITY PROTECTION STATE ---
  const [securityBlurActive, setSecurityBlurActive] = useState(false);
  const [securityAlertMsg, setSecurityAlertMsg] = useState('');

  // --- ADMIN AUTH & DASHBOARD STATE ---
  const [adminLoginModalOpen, setAdminLoginModalOpen] = useState(false);
  const [adminCredentialsStored, setAdminCredentialsStored] = useState({ username: 'admin', password: 'admin123' });
  const [adminCreds, setAdminCreds] = useState({ username: '', password: '' });
  const [adminLoginError, setAdminLoginError] = useState('');
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [adminTab, setAdminTab] = useState('clients'); // 'clients' | 'portfolio' | 'packages' | 'inquiries' | 'security'
  const [newAdminUserInput, setNewAdminUserInput] = useState('');
  const [newAdminPassInput, setNewAdminPassInput] = useState('');
  const [showNewAdminPass, setShowNewAdminPass] = useState(false);

  // Admin Forms State
  const [newClientForm, setNewClientForm] = useState({
    clientName: '',
    folderName: '',
    clientId: '',
    password: '',
    eventDate: '',
    maxDownloads: 30
  });
  const [selectedAdminClientId, setSelectedAdminClientId] = useState('client-demo-1');
  const [newClientPhoto, setNewClientPhoto] = useState({ title: '', url: '' });
  const [newPortfolioItem, setNewPortfolioItem] = useState({
    title: '',
    category: 'Weddings',
    url: '',
    featured: true
  });
  const [newHeroSlideUrl, setNewHeroSlideUrl] = useState('');
  const [newFeatureInputs, setNewFeatureInputs] = useState({});

  const activeClient = useMemo(
    () => clients.find((c) => c.id === loggedInClientId) || null,
    [clients, loggedInClientId]
  );

  // Secret Keyboard Shortcut (Ctrl+Shift+A or Alt+A) to open Admin Login / Dashboard
  useEffect(() => {
    const handleSecretAdminShortcut = (e) => {
      if (((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') || (e.altKey && e.key.toLowerCase() === 'a')) {
        e.preventDefault();
        if (isAdminAuthenticated) {
          setActiveView('admin');
        } else {
          setAdminLoginModalOpen(true);
        }
      }
    };
    window.addEventListener('keydown', handleSecretAdminShortcut);
    return () => window.removeEventListener('keydown', handleSecretAdminShortcut);
  }, [isAdminAuthenticated]);

  // Helper toast notification
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev && prev.message === message ? null : prev));
    }, 4200);
  };

  // --- FIREBASE AUTH & REALTIME SYNC ---
  useEffect(() => {
    if (!auth) return;
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (e) {
        console.warn('Auth fallback:', e);
      }
    };
    initAuth();
    const unsub = onAuthStateChanged(auth, (u) => setFirebaseUser(u));
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!db || !firebaseUser) return;
    const studioDocRef = doc(db, 'artifacts', appId, 'public', 'data', 'studioState', 'main');
    const unsub = onSnapshot(
      studioDocRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          if (data.siteConfig) setSiteConfig(data.siteConfig);
          if (data.portfolio) setPortfolio(data.portfolio);
          if (data.packages) setPackages(data.packages);
          if (data.clients) setClients(data.clients);
          if (data.inquiries) setInquiries(data.inquiries);
          if (data.adminCredentialsStored) setAdminCredentialsStored(data.adminCredentialsStored);
        } else {
          setDoc(studioDocRef, {
            siteConfig: INITIAL_SITE_CONFIG,
            portfolio: INITIAL_PORTFOLIO,
            packages: INITIAL_PACKAGES,
            clients: INITIAL_CLIENTS,
            inquiries,
            adminCredentialsStored
          }).catch(() => {});
        }
      },
      (err) => console.warn('Firestore snapshot listener:', err)
    );
    return () => unsub();
  }, [firebaseUser]);

  const syncToCloud = async (updatedFields) => {
    if (!db || !firebaseUser) return;
    try {
      const studioDocRef = doc(db, 'artifacts', appId, 'public', 'data', 'studioState', 'main');
      await setDoc(studioDocRef, updatedFields, { merge: true });
    } catch (err) {
      console.warn('Cloud sync skipped:', err);
    }
  };

  // --- HERO SLIDESHOW AUTO-PLAY ---
  useEffect(() => {
    if (activeView !== 'home') return;
    const timer = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % siteConfig.heroSlides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [activeView, siteConfig.heroSlides.length]);

  // --- STRICT ANTI-SCREENSHOT & CONTENT PROTECTION (Active when in Client Gallery) ---
  useEffect(() => {
    if (activeView !== 'client-gallery' || !activeClient) {
      setSecurityBlurActive(false);
      return;
    }

    const triggerSecurityShield = (reason) => {
      setSecurityBlurActive(true);
      setSecurityAlertMsg(reason);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        triggerSecurityShield('Tab switch ya screen background detect hui hai. Suraksha ke liye gallery blur kar di gayi hai.');
      }
    };

    const handleWindowBlur = () => {
      triggerSecurityShield('Window focus se bahar gayi ya screen capture/mirroring tool active hua hai.');
    };

    const handleKeyDown = (e) => {
      const isPrintScreen = e.key === 'PrintScreen' || e.keyCode === 44;
      const isMacScreenshot = (e.metaKey || e.ctrlKey) && e.shiftKey && ['3', '4', '5', 's', 'S'].includes(e.key);
      const isSaveOrPrint = (e.ctrlKey || e.metaKey) && ['s', 'S', 'p', 'P', 'u', 'U'].includes(e.key);
      const isDevTools = (e.ctrlKey || e.metaKey) && e.shiftKey && ['i', 'I', 'j', 'J', 'c', 'C'].includes(e.key);

      if (isPrintScreen || isMacScreenshot || isSaveOrPrint || isDevTools) {
        e.preventDefault();
        e.stopPropagation();
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText('Protected Content - Ishu Digital Photo Studio').catch(() => {});
        }
        triggerSecurityShield(
          'Screenshot, Print, ya Unauthorized Save shortcut block kar diya gaya hai! Photo save karne ke liye corner wale "Save Photo" button ka upyog karein.'
        );
      }
    };

    const handleKeyUp = (e) => {
      if (e.key === 'PrintScreen' || e.keyCode === 44) {
        triggerSecurityShield('PrintScreen detect hua! Gallery suraksha ke liye lock kar di gayi hai.');
      }
    };

    const handleContextMenu = (e) => {
      e.preventDefault();
      showToast('Right-click disabled hai. Official "Save Photo" button se HD photo download karein.', 'warning');
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);
    window.addEventListener('keydown', handleKeyDown, true);
    window.addEventListener('keyup', handleKeyUp, true);
    document.addEventListener('contextmenu', handleContextMenu);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
      window.removeEventListener('keydown', handleKeyDown, true);
      window.removeEventListener('keyup', handleKeyUp, true);
      document.removeEventListener('contextmenu', handleContextMenu);
    };
  }, [activeView, activeClient]);

  // --- SCROLL TO SECTION HELPER ---
  const navigateToSection = (sectionId) => {
    setMobileMenuOpen(false);
    if (activeView !== 'home') {
      setActiveView('home');
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // --- CLIENT LOGIN & DOWNLOAD HANDLERS ---
  const handleClientLogin = (e) => {
    e.preventDefault();
    setClientLoginError('');
    const found = clients.find(
      (c) =>
        c.clientId.trim().toLowerCase() === clientCreds.clientId.trim().toLowerCase() &&
        c.password === clientCreds.password
    );
    if (!found) {
      setClientLoginError('Galat Client ID ya Password. Kripya Ishu Digital Photo Studio se mili ID dalein.');
      return;
    }
    setLoggedInClientId(found.id);
    setClientLoginModalOpen(false);
    setClientCreds({ clientId: '', password: '' });
    setActiveView('client-gallery');
    setSecurityBlurActive(false);
    showToast(`Swagat hai, ${found.clientName}! Aapki Private Gallery khul gayi hai.`);
  };

  const handleSavePrivatePhoto = async (photo) => {
    if (!activeClient) return;
    const alreadySaved = activeClient.downloadedPhotoIds.includes(photo.id);
    const remaining = activeClient.maxDownloads - activeClient.downloadedPhotoIds.length;

    if (!alreadySaved && remaining <= 0) {
      showToast('Aapki 30 free HD photos download karne ki limit poori ho chuki hai!', 'error');
      return;
    }

    setDownloadingPhotoId(photo.id);

    // Update download counter if this photo hasn't been saved before
    if (!alreadySaved) {
      const updatedClients = clients.map((c) =>
        c.id === activeClient.id
          ? { ...c, downloadedPhotoIds: [...c.downloadedPhotoIds, photo.id] }
          : c
      );
      setClients(updatedClients);
      syncToCloud({ clients: updatedClients });
    }

    // Perform clean watermark-free HD file download
    try {
      const response = await fetch(photo.url, { mode: 'cors' });
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      const safeName = (photo.title || 'IshuStudio_HD').replace(/[^a-zA-Z0-9_-]/g, '_');
      link.download = `${safeName}_IshuDigitalStudio_HD.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
      const newLeft = alreadySaved ? remaining : remaining - 1;
      showToast(`Clean HD Photo saved! Downloads left: ${newLeft}/${activeClient.maxDownloads}`);
    } catch (err) {
      // Fallback for data URLs or strict CORS hosts
      const link = document.createElement('a');
      link.href = photo.url;
      link.target = '_blank';
      link.download = `${photo.title || 'Ishu_HD_Photo'}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      const newLeft = alreadySaved ? remaining : remaining - 1;
      showToast(`HD Photo initiated! Downloads left: ${newLeft}/${activeClient.maxDownloads}`);
    } finally {
      setDownloadingPhotoId(null);
    }
  };

  // --- ADMIN AUTH & MANAGEMENT HANDLERS ---
  const handleAdminLogin = (e) => {
    e.preventDefault();
    setAdminLoginError('');
    if (
      adminCreds.username.trim() === adminCredentialsStored.username &&
      adminCreds.password === adminCredentialsStored.password
    ) {
      setIsAdminAuthenticated(true);
      setAdminLoginModalOpen(false);
      setAdminCreds({ username: '', password: '' });
      setActiveView('admin');
      showToast('Admin Control Panel unlocked, Rakesh Kumar ji!');
    } else {
      setAdminLoginError('Invalid Admin Username ya Password. Auto-Fill button ka use karein.');
    }
  };

  const handleUpdateAdminPassword = (e) => {
    e.preventDefault();
    const trimmedUser = newAdminUserInput.trim();
    const trimmedPass = newAdminPassInput.trim();

    if (!trimmedUser && !trimmedPass) {
      showToast('Kripya naya Admin ID ya naya Password dalein.', 'error');
      return;
    }

    if (trimmedUser && trimmedUser.length < 3) {
      showToast('Naya Admin ID kam se kam 3 characters ka hona chahiye.', 'error');
      return;
    }

    if (trimmedPass && trimmedPass.length < 4) {
      showToast('Naya Password kam se kam 4 characters ka hona chahiye.', 'error');
      return;
    }

    const updatedCreds = {
      username: trimmedUser || adminCredentialsStored.username,
      password: trimmedPass || adminCredentialsStored.password
    };
    setAdminCredentialsStored(updatedCreds);
    setNewAdminUserInput('');
    setNewAdminPassInput('');
    syncToCloud({ adminCredentialsStored: updatedCreds });
    showToast(
      `Admin Login ID (${updatedCreds.username}) aur Password successfully update ho gaye hain!`
    );
  };

  const handleCreateClient = (e) => {
    e.preventDefault();
    if (!newClientForm.clientName || !newClientForm.clientId || !newClientForm.password) return;
    if (clients.some((c) => c.clientId.toLowerCase() === newClientForm.clientId.trim().toLowerCase())) {
      showToast('Yeh Client ID pehle se maujood hai!', 'error');
      return;
    }
    const created = {
      id: `client-${Date.now()}`,
      clientId: newClientForm.clientId.trim(),
      password: newClientForm.password,
      clientName: newClientForm.clientName.trim(),
      folderName: newClientForm.folderName.trim() || `${newClientForm.clientName.trim()} Shoot Folder`,
      eventDate: newClientForm.eventDate || new Date().toISOString().split('T')[0],
      maxDownloads: Number(newClientForm.maxDownloads) || 30,
      downloadedPhotoIds: [],
      photos: []
    };
    const updated = [created, ...clients];
    setClients(updated);
    setSelectedAdminClientId(created.id);
    setNewClientForm({ clientName: '', folderName: '', clientId: '', password: '', eventDate: '', maxDownloads: 30 });
    syncToCloud({ clients: updated });
    showToast(`Naya Client Folder "${created.folderName}" ban gaya hai!`);
  };

  const handleDeleteClientFolder = (targetId) => {
    const updated = clients.filter((c) => c.id !== targetId);
    setClients(updated);
    if (selectedAdminClientId === targetId) {
      setSelectedAdminClientId(updated[0]?.id || '');
    }
    syncToCloud({ clients: updated });
    showToast('Client folder aur account delete kar diya gaya hai.');
  };

  const handleCopyClientCredentials = (c) => {
    const shareText = `Namaste ${c.clientName}! Aapki Ishu Digital Photo Studio Private Gallery taiyar hai.\nLogin ID: ${c.clientId}\nPassword: ${c.password}\nFree HD Downloads: ${c.maxDownloads} Photos`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(shareText).catch(() => {});
    }
    showToast(`Client ID (${c.clientId}) aur Password clipboard par copy ho gaye hain!`);
  };

  const handleAddPhotoToClient = (e) => {
    e.preventDefault();
    if (!selectedAdminClientId || !newClientPhoto.url) return;
    const updated = clients.map((c) => {
      if (c.id !== selectedAdminClientId) return c;
      return {
        ...c,
        photos: [
          {
            id: `cp-${Date.now()}`,
            title: newClientPhoto.title.trim() || `HD Shot #${c.photos.length + 1}`,
            url: newClientPhoto.url.trim()
          },
          ...c.photos
        ]
      };
    });
    setClients(updated);
    setNewClientPhoto({ title: '', url: '' });
    syncToCloud({ clients: updated });
    showToast('HD Photo client ke private folder mein add ho gayi!');
  };

  const handleClientLocalFileUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length || !selectedAdminClientId) return;
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        setClients((prev) => {
          const updated = prev.map((c) => {
            if (c.id !== selectedAdminClientId) return c;
            return {
              ...c,
              photos: [
                {
                  id: `cp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                  title: file.name.replace(/\.[^/.]+$/, ''),
                  url: reader.result
                },
                ...c.photos
              ]
            };
          });
          syncToCloud({ clients: updated });
          return updated;
        });
      };
      reader.readAsDataURL(file);
    });
    showToast(`${files.length} local photo(s) upload ho gayi hain!`);
    e.target.value = '';
  };

  const handleResetClientLimit = (targetId) => {
    const updated = clients.map((c) =>
      c.id === targetId ? { ...c, downloadedPhotoIds: [] } : c
    );
    setClients(updated);
    syncToCloud({ clients: updated });
    showToast('Client ki 30-photo download limit reset (30/30) kar di gayi hai!');
  };

  const handleAddPortfolioPhoto = (e) => {
    e.preventDefault();
    if (!newPortfolioItem.url) return;
    const item = {
      id: `p-${Date.now()}`,
      title: newPortfolioItem.title.trim() || 'Signature Studio Capture',
      category: newPortfolioItem.category,
      featured: newPortfolioItem.featured,
      url: newPortfolioItem.url.trim()
    };
    const updated = [item, ...portfolio];
    setPortfolio(updated);
    setNewPortfolioItem({ title: '', category: 'Weddings', url: '', featured: true });
    syncToCloud({ portfolio: updated });
    showToast('Public Portfolio mein nayi photo publish ho gayi!');
  };

  const handlePortfolioLocalUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setNewPortfolioItem((prev) => ({
        ...prev,
        title: prev.title || file.name.replace(/\.[^/.]+$/, ''),
        url: reader.result
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleDeletePortfolio = (id) => {
    const updated = portfolio.filter((p) => p.id !== id);
    setPortfolio(updated);
    syncToCloud({ portfolio: updated });
    showToast('Photo public portfolio se hata di gayi.');
  };

  // --- INQUIRY FORM SUBMIT ---
  const handleInquirySubmit = (e) => {
    e.preventDefault();
    if (!inquiryForm.name || !inquiryForm.phone) return;
    const newInq = {
      id: `inq-${Date.now()}`,
      ...inquiryForm,
      status: 'New Inquiry',
      createdAt: new Date().toISOString().split('T')[0]
    };
    const updatedInqs = [newInq, ...inquiries];
    setInquiries(updatedInqs);
    syncToCloud({ inquiries: updatedInqs });
    showToast('Dhanyavaad! Aapki shoot inquiry Rakesh Kumar ji ko bhej di gayi hai.');
    setInquiryForm({ name: '', phone: '', eventDate: '', eventType: 'Wedding', location: '' });
  };

  const handleGetQuote = (pkgName) => {
    setInquiryForm((prev) => ({ ...prev, eventType: `${pkgName} Package` }));
    navigateToSection('contact');
    showToast(`${pkgName} Package select kiya gaya hai. Kripya apni details bharein.`);
  };

  // Filtered portfolio items
  const filteredPortfolio = useMemo(() => {
    if (portfolioCategory === 'All') return portfolio;
    return portfolio.filter((p) => p.category === portfolioCategory);
  }, [portfolio, portfolioCategory]);

  // --- THEME CLASSES ---
  const bgMain = darkMode ? 'bg-[#0A0A0C] text-[#F5F2EB]' : 'bg-[#FAF8F5] text-[#181715]';
  const bgCard = darkMode
    ? 'bg-[#121216] border-[#26231D] text-[#F5F2EB]'
    : 'bg-white border-[#E6DFD3] text-[#181715]';
  const bgSubtle = darkMode ? 'bg-[#16161B]' : 'bg-[#F2EDE4]';
  const textMuted = darkMode ? 'text-[#A39E93]' : 'text-[#5C574E]';
  const goldText = darkMode ? 'text-[#D4AF37]' : 'text-[#9E7B1E]';
  const goldBg = 'bg-gradient-to-r from-[#C59B27] via-[#DFBD56] to-[#B68D1E] text-[#0A0A0C]';
  const goldBorder = darkMode ? 'border-[#D4AF37]/40' : 'border-[#9E7B1E]/40';

  return (
    <div className={`min-h-screen transition-colors duration-300 font-sans selection:bg-[#D4AF37] selection:text-black ${bgMain}`}>
      {/* Google Fonts & Custom Anti-Selection / Watermark CSS */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Montserrat:wght@300;400;500;600;700&display=swap');
        .font-serif-luxury {
          font-family: 'Cormorant Garamond', Georgia, serif;
        }
        body {
          font-family: 'Montserrat', sans-serif;
        }
        .protected-media {
          -webkit-user-select: none;
          -moz-user-select: none;
          -ms-user-select: none;
          user-select: none;
          -webkit-touch-callout: none;
          -webkit-user-drag: none;
        }
        @media print {
          body * {
            display: none !important;
          }
          body::after {
            content: "Printing & Screenshots are strictly prohibited by Ishu Digital Photo Studio.";
            display: block;
            padding: 40px;
            font-size: 24px;
            text-align: center;
          }
        }
      `}</style>

      {/* --- FLOATING TOAST NOTIFICATION --- */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-[100] max-w-md animate-fade-in">
          <div
            className={`flex items-center gap-3 px-5 py-3.5 rounded-xl shadow-2xl border backdrop-blur-md ${
              toast.type === 'error'
                ? 'bg-red-950/95 border-red-500/50 text-red-100'
                : toast.type === 'warning'
                ? 'bg-amber-950/95 border-amber-500/50 text-amber-100'
                : 'bg-[#141418]/95 border-[#D4AF37]/60 text-[#F5F2EB]'
            }`}
          >
            {toast.type === 'error' || toast.type === 'warning' ? (
              <AlertTriangle className="w-5 h-5 text-[#D4AF37] shrink-0" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-[#D4AF37] shrink-0" />
            )}
            <p className="text-xs sm:text-sm font-medium leading-snug">{toast.message}</p>
            <button onClick={() => setToast(null)} className="ml-2 opacity-70 hover:opacity-100">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* --- NAVIGATION BAR (HEADER) --- */}
      <header
        className={`sticky top-0 z-50 border-b backdrop-blur-xl transition-colors ${
          darkMode
            ? 'bg-[#0A0A0C]/85 border-[#26231D]'
            : 'bg-[#FAF8F5]/90 border-[#E6DFD3]'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* Studio Brand Logo (Double-click opens secret Admin Panel) */}
          <button
            onClick={() => {
              setActiveView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onDoubleClick={() => {
              if (isAdminAuthenticated) {
                setActiveView('admin');
              } else {
                setAdminLoginModalOpen(true);
              }
            }}
            title="Ishu Digital Photo Studio (Double-click for Owner Admin)"
            className="flex items-center gap-3 text-left group"
          >
            <div className={`w-10 h-10 rounded-full flex items-center justify-center border ${goldBorder} bg-[#D4AF37]/10 group-hover:scale-105 transition-transform`}>
              <Camera className={`w-5 h-5 ${goldText}`} />
            </div>
            <div>
              <span className="block font-serif-luxury text-lg sm:text-xl font-bold tracking-wider uppercase leading-none">
                Ishu Digital
              </span>
              <span className={`block text-[10px] tracking-[0.28em] uppercase mt-1 ${goldText}`}>
                Photo Studio
              </span>
            </div>
          </button>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-8 text-xs uppercase tracking-[0.18em] font-medium">
            <button onClick={() => navigateToSection('home')} className={`hover:text-[#D4AF37] transition-colors ${activeView === 'home' ? '' : textMuted}`}>
              Home
            </button>
            <button onClick={() => navigateToSection('portfolio')} className="hover:text-[#D4AF37] transition-colors">
              Portfolio
            </button>
            <button onClick={() => navigateToSection('services')} className="hover:text-[#D4AF37] transition-colors">
              Services
            </button>
            <button onClick={() => navigateToSection('about')} className="hover:text-[#D4AF37] transition-colors">
              About
            </button>
            <button onClick={() => navigateToSection('contact')} className="hover:text-[#D4AF37] transition-colors">
              Contact
            </button>
          </nav>

          {/* Right Action Controls: Theme Toggle + Highlighted Client Login */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setDarkMode(!darkMode)}
              aria-label="Toggle Theme"
              className={`p-2.5 rounded-full border transition-all ${
                darkMode
                  ? 'border-[#2B2821] bg-[#15151A] text-[#D4AF37] hover:bg-[#1E1E24]'
                  : 'border-[#DFD7C8] bg-white text-[#8B6B16] hover:bg-[#F3EFE6]'
              }`}
              title={darkMode ? 'Switch to Light Mode' : 'Switch to Luxury Dark Mode'}
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {activeClient ? (
              <button
                onClick={() => setActiveView('client-gallery')}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider shadow-lg transition-transform hover:scale-105 ${goldBg}`}
              >
                <Shield className="w-3.5 h-3.5" />
                <span>My Gallery ({activeClient.maxDownloads - activeClient.downloadedPhotoIds.length}/{activeClient.maxDownloads})</span>
              </button>
            ) : (
              <button
                onClick={() => setClientLoginModalOpen(true)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider shadow-lg transition-transform hover:scale-105 ${goldBg}`}
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Client Login</span>
              </button>
            )}

            <button
              onClick={() => {
                if (isAdminAuthenticated) {
                  setActiveView('admin');
                } else {
                  setAdminLoginModalOpen(true);
                }
              }}
              className={`hidden sm:flex items-center gap-1.5 px-3.5 py-2.5 rounded-full text-xs font-semibold border transition-colors ${
                isAdminAuthenticated
                  ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#D4AF37]'
                  : `${goldBorder} ${textMuted} hover:text-[#D4AF37]`
              }`}
              title="Owner Admin Dashboard (Ctrl+Shift+A)"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>{isAdminAuthenticated ? 'Admin Panel' : 'Admin'}</span>
            </button>

            {/* Mobile Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`lg:hidden p-2.5 rounded-lg border ${goldBorder}`}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <div className="space-y-1.5 w-5"><span className="block h-0.5 bg-current"></span><span className="block h-0.5 bg-current"></span><span className="block h-0.5 bg-current w-3.5"></span></div>}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className={`lg:hidden px-6 py-5 border-t space-y-4 text-sm uppercase tracking-widest ${darkMode ? 'bg-[#0E0E12] border-[#26231D]' : 'bg-white border-[#E6DFD3]'}`}>
            <button onClick={() => navigateToSection('home')} className="block w-full text-left py-1.5">Home</button>
            <button onClick={() => navigateToSection('portfolio')} className="block w-full text-left py-1.5">Portfolio</button>
            <button onClick={() => navigateToSection('services')} className="block w-full text-left py-1.5">Services & Packages</button>
            <button onClick={() => navigateToSection('about')} className="block w-full text-left py-1.5">About Rakesh Kumar</button>
            <button onClick={() => navigateToSection('contact')} className="block w-full text-left py-1.5">Contact & Booking</button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                if (isAdminAuthenticated) {
                  setActiveView('admin');
                } else {
                  setAdminLoginModalOpen(true);
                }
              }}
              className={`block w-full text-left py-1.5 font-semibold ${goldText}`}
            >
              {isAdminAuthenticated ? 'Open Admin Dashboard' : 'Owner Admin Login'}
            </button>
          </div>
        )}
      </header>

      {/* =====================================================================
          VIEW 1: PUBLIC LUXURY PORTFOLIO WEBSITE (HOME, PORTFOLIO, SERVICES, ABOUT, CONTACT)
         ===================================================================== */}
      {activeView === 'home' && (
        <main>
          {/* --- HERO FULL-SCREEN SLIDESHOW --- */}
          <section id="home" className="relative h-[88vh] min-h-[580px] w-full overflow-hidden flex items-center justify-center">
            {siteConfig.heroSlides.map((slide, idx) => (
              <div
                key={idx}
                className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                  idx === heroIndex ? 'opacity-100 scale-100' : 'opacity-0 scale-105 pointer-events-none'
                }`}
                style={{ transitionProperty: 'opacity, transform' }}
              >
                <img
                  src={slide.url}
                  alt={slide.title}
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-black/65 via-black/45 to-[#0A0A0C]" />
              </div>
            ))}

            {/* Hero Overlay Content */}
            <div className="relative z-10 max-w-4xl mx-auto px-6 text-center text-white">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-black/45 border border-[#D4AF37]/50 backdrop-blur-md mb-6">
                <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span className="text-[11px] uppercase tracking-[0.25em] text-[#F3DF9B]">
                  {siteConfig.studioName} • Rewari, Haryana
                </span>
              </div>

              <h1 className="font-serif-luxury text-4xl sm:text-6xl lg:text-7xl font-bold leading-tight tracking-tight drop-shadow-lg">
                “{siteConfig.tagline}”
              </h1>

              <p className="mt-5 text-sm sm:text-lg text-neutral-200 max-w-2xl mx-auto font-light leading-relaxed">
                {siteConfig.subTagline}
              </p>

              <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
                <button
                  onClick={() => navigateToSection('contact')}
                  className={`px-8 py-4 rounded-full text-xs sm:text-sm font-bold uppercase tracking-[0.18em] shadow-2xl transition-transform hover:scale-105 ${goldBg}`}
                >
                  Book a Shoot
                </button>
                <button
                  onClick={() => navigateToSection('portfolio')}
                  className="px-8 py-4 rounded-full text-xs sm:text-sm font-semibold uppercase tracking-[0.18em] bg-white/10 hover:bg-white/20 text-white border border-white/30 backdrop-blur-md transition-all"
                >
                  Explore Portfolio
                </button>
              </div>
            </div>

            {/* Slide Indicators */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2.5">
              {siteConfig.heroSlides.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setHeroIndex(idx)}
                  aria-label={`Slide ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === heroIndex ? 'w-10 bg-[#D4AF37]' : 'w-2.5 bg-white/40 hover:bg-white/70'
                  }`}
                />
              ))}
            </div>
          </section>

          {/* --- CURATED BEST SHOTS & BRIEF INTRO --- */}
          <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <span className={`text-xs uppercase tracking-[0.28em] font-semibold ${goldText}`}>
                Signature Collection
              </span>
              <h2 className="font-serif-luxury text-3xl sm:text-5xl font-bold mt-2">
                Best Shots Ki Ek Jhalak
              </h2>
              <p className={`mt-3 text-sm leading-relaxed ${textMuted}`}>
                Har tasveer ek kahani kehti hai—Rakesh Kumar ke artistic vision ke saath har emotion ko royal touch.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {portfolio.slice(0, 6).map((item) => (
                <div
                  key={item.id}
                  onClick={() => setPublicLightboxPhoto(item)}
                  className="group relative aspect-[4/5] rounded-2xl overflow-hidden cursor-pointer shadow-xl border border-[#D4AF37]/15"
                >
                  <img
                    src={item.url}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent opacity-80 group-hover:opacity-95 transition-opacity" />
                  <div className="absolute bottom-5 left-5 right-5 text-white">
                    <span className="text-[10px] uppercase tracking-[0.22em] text-[#D4AF37] font-semibold">
                      {item.category}
                    </span>
                    <h3 className="font-serif-luxury text-xl font-semibold mt-1">{item.title}</h3>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* --- PUBLIC PORTFOLIO GALLERY WITH CATEGORY FILTERS --- */}
          <section id="portfolio" className={`py-20 px-4 sm:px-6 lg:px-8 border-y ${darkMode ? 'bg-[#0E0E12] border-[#211F1A]' : 'bg-[#F4EFE6] border-[#E5DEC9]'}`}>
            <div className="max-w-7xl mx-auto">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                <div>
                  <span className={`text-xs uppercase tracking-[0.28em] font-semibold ${goldText}`}>
                    Curated Archives
                  </span>
                  <h2 className="font-serif-luxury text-3xl sm:text-5xl font-bold mt-2">
                    Public Portfolio Gallery
                  </h2>
                </div>

                {/* Category Filter Buttons */}
                <div className="flex flex-wrap gap-2">
                  {['All', 'Weddings', 'Pre-Wedding', 'Portraits', 'Events'].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setPortfolioCategory(cat)}
                      className={`px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all ${
                        portfolioCategory === cat
                          ? `${goldBg} shadow-md`
                          : darkMode
                          ? 'bg-[#18181E] text-neutral-300 hover:bg-[#23232B] border border-[#2B2821]'
                          : 'bg-white text-neutral-700 hover:bg-neutral-100 border border-[#E2DACB]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Gallery Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {filteredPortfolio.map((photo) => (
                  <div
                    key={photo.id}
                    onClick={() => setPublicLightboxPhoto(photo)}
                    className={`group relative aspect-[3/4] rounded-xl overflow-hidden cursor-pointer border ${goldBorder}`}
                  >
                    <img
                      src={photo.url}
                      alt={photo.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-4 text-white">
                      <span className="self-end p-2 rounded-full bg-black/60 border border-white/20">
                        <Eye className="w-4 h-4 text-[#D4AF37]" />
                      </span>
                      <div>
                        <p className="text-[10px] uppercase tracking-widest text-[#D4AF37]">{photo.category}</p>
                        <p className="font-serif-luxury text-lg font-semibold leading-snug">{photo.title}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* --- SERVICES & PACKAGES --- */}
          <section id="services" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <span className={`text-xs uppercase tracking-[0.28em] font-semibold ${goldText}`}>
                Bespoke Collections
              </span>
              <h2 className="font-serif-luxury text-3xl sm:text-5xl font-bold mt-2">
                Services & Photography Packages
              </h2>
              <p className={`mt-3 text-sm ${textMuted}`}>
                Har celebration ke liye tailored luxury coverage—transparent deliverables aur heirloom albums ke saath.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
              {packages.map((pkg) => (
                <div
                  key={pkg.id}
                  className={`relative rounded-3xl p-8 border flex flex-col justify-between transition-transform duration-300 hover:-translate-y-1 ${
                    pkg.popular
                      ? darkMode
                        ? 'bg-gradient-to-b from-[#1A1812] to-[#111115] border-[#D4AF37] shadow-2xl shadow-[#D4AF37]/10'
                        : 'bg-gradient-to-b from-[#FFFDF7] to-white border-[#B89022] shadow-2xl'
                      : bgCard
                  }`}
                >
                  {pkg.popular && (
                    <span className={`absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest shadow ${goldBg}`}>
                      Most Popular Choice
                    </span>
                  )}

                  <div>
                    <div className="flex items-baseline justify-between">
                      <h3 className="font-serif-luxury text-3xl font-bold">{pkg.name}</h3>
                      <span className={`font-serif-luxury text-3xl font-bold ${goldText}`}>{pkg.price}</span>
                    </div>
                    <p className={`text-xs uppercase tracking-wider mt-1 ${textMuted}`}>{pkg.tagline}</p>

                    <div className={`my-6 p-4 rounded-2xl space-y-2.5 text-xs ${bgSubtle}`}>
                      <div className="flex justify-between gap-2">
                        <span className={textMuted}>Coverage:</span>
                        <span className="font-semibold text-right">{pkg.hours}</span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className={textMuted}>Edited Photos:</span>
                        <span className="font-semibold text-right">{pkg.editedPhotos}</span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className={textMuted}>Album:</span>
                        <span className="font-semibold text-right">{pkg.albumDetails}</span>
                      </div>
                    </div>

                    <ul className="space-y-3 text-sm mb-8">
                      {pkg.features.map((feat, i) => (
                        <li key={i} className="flex items-start gap-2.5">
                          <Check className={`w-4 h-4 mt-0.5 shrink-0 ${goldText}`} />
                          <span className={darkMode ? 'text-neutral-300' : 'text-neutral-700'}>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    onClick={() => handleGetQuote(pkg.name)}
                    className={`w-full py-3.5 rounded-full text-xs font-bold uppercase tracking-[0.18em] transition-all ${
                      pkg.popular
                        ? `${goldBg} shadow-lg hover:opacity-95`
                        : darkMode
                        ? 'border border-[#D4AF37]/60 text-[#D4AF37] hover:bg-[#D4AF37] hover:text-black'
                        : 'border border-[#9E7B1E] text-[#9E7B1E] hover:bg-[#9E7B1E] hover:text-white'
                    }`}
                  >
                    Get Quote
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* --- TESTIMONIALS / CLIENT REVIEWS --- */}
          <section className={`py-20 px-4 sm:px-6 lg:px-8 border-t ${darkMode ? 'bg-[#0E0E12] border-[#211F1A]' : 'bg-[#F4EFE6] border-[#E5DEC9]'}`}>
            <div className="max-w-7xl mx-auto">
              <div className="text-center max-w-2xl mx-auto mb-14">
                <span className={`text-xs uppercase tracking-[0.28em] font-semibold ${goldText}`}>
                  Words of Love
                </span>
                <h2 className="font-serif-luxury text-3xl sm:text-5xl font-bold mt-2">
                  Purane Clients Ke Reviews
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {INITIAL_TESTIMONIALS.map((rev) => (
                  <div key={rev.id} className={`p-7 rounded-2xl border ${bgCard}`}>
                    <div className="flex gap-1 text-[#D4AF37] mb-4">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                    <p className={`text-sm italic leading-relaxed mb-6 ${darkMode ? 'text-neutral-300' : 'text-neutral-700'}`}>
                      “{rev.quote}”
                    </p>
                    <div className="border-t border-current/10 pt-4">
                      <p className="font-serif-luxury text-lg font-bold">{rev.name}</p>
                      <p className={`text-xs ${textMuted}`}>{rev.event} • {rev.location}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* --- ABOUT US & CONTACT / BOOKING SECTION --- */}
          <section id="about" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-24">
              <div className="lg:col-span-5">
                <div className="relative rounded-3xl overflow-hidden aspect-[4/5] border-2 border-[#D4AF37]/40 shadow-2xl">
                  <img
                    src="https://images.unsplash.com/photo-1554048612-b6a482bc67e5?auto=format&fit=crop&w=1000&q=85"
                    alt="Rakesh Kumar - Ishu Digital Photo Studio"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-6 text-white">
                    <p className="text-xs uppercase tracking-[0.25em] text-[#D4AF37]">Founder & Lead Photographer</p>
                    <h3 className="font-serif-luxury text-3xl font-bold mt-1">{siteConfig.ownerName}</h3>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 space-y-6">
                <span className={`text-xs uppercase tracking-[0.28em] font-semibold ${goldText}`}>
                  Our Story & Heritage
                </span>
                <h2 className="font-serif-luxury text-3xl sm:text-5xl font-bold leading-tight">
                  {siteConfig.studioName}
                </h2>
                <p className={`text-base leading-relaxed ${darkMode ? 'text-neutral-300' : 'text-neutral-700'}`}>
                  {siteConfig.aboutStory}
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-2">
                  <div className={`p-4 rounded-2xl border ${bgCard}`}>
                    <p className={`font-serif-luxury text-3xl font-bold ${goldText}`}>500+</p>
                    <p className={`text-xs mt-1 ${textMuted}`}>Weddings Captured</p>
                  </div>
                  <div className={`p-4 rounded-2xl border ${bgCard}`}>
                    <p className={`font-serif-luxury text-3xl font-bold ${goldText}`}>4K Ultra</p>
                    <p className={`text-xs mt-1 ${textMuted}`}>Cinema & Portraits</p>
                  </div>
                  <div className={`p-4 rounded-2xl border col-span-2 sm:col-span-1 ${bgCard}`}>
                    <p className={`font-serif-luxury text-3xl font-bold ${goldText}`}>100%</p>
                    <p className={`text-xs mt-1 ${textMuted}`}>Client Privacy Shield</p>
                  </div>
                </div>
              </div>
            </div>

            {/* CONTACT & SHOOT INQUIRY FORM */}
            <div id="contact" className={`rounded-3xl p-8 sm:p-12 border ${bgCard} shadow-2xl`}>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                {/* Studio Contact Info */}
                <div className="lg:col-span-5 flex flex-col justify-between space-y-8">
                  <div>
                    <span className={`text-xs uppercase tracking-[0.28em] font-semibold ${goldText}`}>
                      Get In Touch
                    </span>
                    <h3 className="font-serif-luxury text-3xl sm:text-4xl font-bold mt-2">
                      Apna Shoot Book Karein
                    </h3>
                    <p className={`mt-3 text-sm leading-relaxed ${textMuted}`}>
                      Shaadi, Pre-Wedding, Ring Ceremony ya kisi bhi khaas event ki booking ke liye seedha Rakesh Kumar ji se sampark karein.
                    </p>
                  </div>

                  <div className="space-y-5 text-sm">
                    <div className="flex items-start gap-3.5">
                      <MapPin className={`w-5 h-5 mt-0.5 shrink-0 ${goldText}`} />
                      <div>
                        <p className="font-semibold">Studio Address</p>
                        <p className={textMuted}>{siteConfig.address}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3.5">
                      <Phone className={`w-5 h-5 mt-0.5 shrink-0 ${goldText}`} />
                      <div>
                        <p className="font-semibold">Direct Mobile / Call</p>
                        <div className="flex flex-wrap gap-3 mt-1">
                          {siteConfig.phones.map((num) => (
                            <a
                              key={num}
                              href={`tel:+91${num}`}
                              className={`font-medium underline decoration-[#D4AF37]/50 hover:text-[#D4AF37]`}
                            >
                              +91 {num}
                            </a>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Direct WhatsApp Chat Button */}
                  <a
                    href={`https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(
                      'Namaste Rakesh Kumar ji (Ishu Digital Photo Studio), mujhe photography shoot booking ke baare mein jaankari chahiye.'
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-3 px-6 py-4 rounded-2xl bg-[#1E9E54] hover:bg-[#198747] text-white font-semibold text-sm shadow-lg transition-transform hover:scale-[1.02]"
                  >
                    <MessageCircle className="w-5 h-5" />
                    <span>Direct WhatsApp Chat (+91 9991385617)</span>
                  </a>
                </div>

                {/* Inquiry Form */}
                <form onSubmit={handleInquirySubmit} className="lg:col-span-7 space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs uppercase tracking-wider font-semibold mb-2">
                        Aapka Naam *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Jaise: Rahul Sharma"
                        value={inquiryForm.name}
                        onChange={(e) => setInquiryForm({ ...inquiryForm, name: e.target.value })}
                        className={`w-full px-4 py-3.5 rounded-xl border text-sm focus:outline-none focus:border-[#D4AF37] ${bgSubtle} ${goldBorder}`}
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-wider font-semibold mb-2">
                        Phone / WhatsApp Number *
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="10-digit mobile number"
                        value={inquiryForm.phone}
                        onChange={(e) => setInquiryForm({ ...inquiryForm, phone: e.target.value })}
                        className={`w-full px-4 py-3.5 rounded-xl border text-sm focus:outline-none focus:border-[#D4AF37] ${bgSubtle} ${goldBorder}`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    <div>
                      <label className="block text-xs uppercase tracking-wider font-semibold mb-2">
                        Event Date
                      </label>
                      <input
                        type="date"
                        value={inquiryForm.eventDate}
                        onChange={(e) => setInquiryForm({ ...inquiryForm, eventDate: e.target.value })}
                        className={`w-full px-4 py-3.5 rounded-xl border text-sm focus:outline-none focus:border-[#D4AF37] ${bgSubtle} ${goldBorder}`}
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-wider font-semibold mb-2">
                        Event Type / Package
                      </label>
                      <select
                        value={inquiryForm.eventType}
                        onChange={(e) => setInquiryForm({ ...inquiryForm, eventType: e.target.value })}
                        className={`w-full px-4 py-3.5 rounded-xl border text-sm focus:outline-none focus:border-[#D4AF37] ${bgSubtle} ${goldBorder}`}
                      >
                        <option value="Wedding">Wedding Photography</option>
                        <option value="Pre-Wedding">Pre-Wedding Shoot</option>
                        <option value="Basic Package">Basic Package (₹25,000)</option>
                        <option value="Standard Package">Standard Package (₹55,000)</option>
                        <option value="Premium Package">Premium Package (₹95,000)</option>
                        <option value="Ring Ceremony / Events">Ring Ceremony / Events</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-wider font-semibold mb-2">
                        Location / Venue
                      </label>
                      <input
                        type="text"
                        placeholder="Rewari / Village / City"
                        value={inquiryForm.location}
                        onChange={(e) => setInquiryForm({ ...inquiryForm, location: e.target.value })}
                        className={`w-full px-4 py-3.5 rounded-xl border text-sm focus:outline-none focus:border-[#D4AF37] ${bgSubtle} ${goldBorder}`}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className={`w-full py-4 rounded-xl text-xs sm:text-sm font-bold uppercase tracking-[0.2em] shadow-xl transition-transform hover:scale-[1.01] ${goldBg}`}
                  >
                    Send Shoot Inquiry
                  </button>
                </form>
              </div>
            </div>
          </section>
        </main>
      )}

      {/* =====================================================================
          VIEW 2: PRIVATE CLIENT GALLERY WITH STRICT ANTI-SCREENSHOT & 30-LIMIT
         ===================================================================== */}
      {activeView === 'client-gallery' && activeClient && (
        <section className="relative min-h-[85vh] py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto select-none">
          {/* ANTI-SCREENSHOT BLUR / LOCKDOWN OVERLAY */}
          {securityBlurActive && (
            <div className="fixed inset-0 z-[90] bg-black/95 backdrop-blur-3xl flex items-center justify-center p-6 text-center text-white">
              <div className="max-w-md p-8 rounded-3xl bg-[#141418] border border-red-500/50 shadow-2xl space-y-5">
                <div className="w-16 h-16 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center mx-auto">
                  <ShieldAlert className="w-8 h-8" />
                </div>
                <h3 className="font-serif-luxury text-3xl font-bold text-red-400">
                  Security Protection Active
                </h3>
                <p className="text-sm text-neutral-300 leading-relaxed">
                  {securityAlertMsg || 'Screen capture ya focus loss detect hone ke kaaran photos ko surakshit roop se hide kar diya gaya hai.'}
                </p>
                <p className="text-xs text-neutral-400">
                  Official HD photo save karne ke liye photo open karke corner wale <strong className="text-[#D4AF37]">“Save Photo”</strong> button ka upyog karein.
                </p>
                <button
                  onClick={() => setSecurityBlurActive(false)}
                  className={`w-full py-3.5 rounded-full text-xs font-bold uppercase tracking-widest ${goldBg}`}
                >
                  Resume Private Gallery
                </button>
              </div>
            </div>
          )}

          {/* Private Gallery Header Bar */}
          <div className={`p-6 sm:p-8 rounded-3xl border mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 ${bgCard}`}>
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4AF37]/15 text-[#D4AF37] text-[11px] font-semibold uppercase tracking-widest mb-2">
                <Shield className="w-3.5 h-3.5" />
                <span>End-to-End Protected Client Vault</span>
              </div>
              <h1 className="font-serif-luxury text-3xl sm:text-4xl font-bold">
                {activeClient.folderName}
              </h1>
              <p className={`text-xs mt-1 ${textMuted}`}>
                Client: <strong className="text-current">{activeClient.clientName}</strong> • Event Date: {activeClient.eventDate} • {activeClient.photos.length} HD Photos
              </p>
            </div>

            {/* Download Limit Counter & Logout */}
            <div className="flex flex-wrap items-center gap-4">
              {(() => {
                const used = activeClient.downloadedPhotoIds.length;
                const left = Math.max(0, activeClient.maxDownloads - used);
                return (
                  <div className={`px-5 py-3 rounded-2xl border ${left === 0 ? 'border-red-500/60 bg-red-950/30' : `${goldBorder} ${bgSubtle}`}`}>
                    <p className="text-[10px] uppercase tracking-widest opacity-75">Free HD Download Quota</p>
                    <p className={`text-lg font-bold ${left === 0 ? 'text-red-400' : goldText}`}>
                      Downloads left: {left}/{activeClient.maxDownloads}
                    </p>
                  </div>
                );
              })()}

              <button
                onClick={() => {
                  setLoggedInClientId(null);
                  setActiveView('home');
                  showToast('Client Gallery se safely logout ho gaye hain.');
                }}
                className="flex items-center gap-2 px-4 py-3 rounded-2xl border border-red-500/40 text-red-400 hover:bg-red-500/10 text-xs font-semibold uppercase tracking-wider"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>

          {/* Limit Exhausted Warning Banner */}
          {activeClient.downloadedPhotoIds.length >= activeClient.maxDownloads && (
            <div className="mb-8 p-4 rounded-2xl bg-red-950/80 border border-red-500/50 text-red-100 flex items-center gap-3 text-sm">
              <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
              <span>
                <strong>Free Download Limit Poori Ho Chuki Hai (30/30):</strong> Aapne apne package ki sabhi 30 free HD photos save kar li hain. Extra photos unlock karne ke liye Ishu Digital Photo Studio (+91 9991385617) se sampark karein.
              </span>
            </div>
          )}

          {/* Protected Photo Grid with Diagonal Transparent Watermark */}
          <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 transition-all duration-300 ${securityBlurActive ? 'blur-3xl opacity-0' : ''}`}>
            {activeClient.photos.map((photo, idx) => {
              const isAlreadySaved = activeClient.downloadedPhotoIds.includes(photo.id);
              return (
                <div
                  key={photo.id}
                  onClick={() => setPrivateLightboxIndex(idx)}
                  onContextMenu={(e) => e.preventDefault()}
                  onDragStart={(e) => e.preventDefault()}
                  className={`group relative aspect-[4/3] rounded-2xl overflow-hidden cursor-pointer border shadow-lg protected-media ${goldBorder}`}
                >
                  <img
                    src={photo.url}
                    alt={photo.title}
                    draggable={false}
                    className="w-full h-full object-cover pointer-events-none transition-transform duration-500 group-hover:scale-105"
                  />

                  {/* Transparent Diagonal Studio Watermark Overlay (Preview Only) */}
                  <div className="absolute inset-0 pointer-events-none overflow-hidden flex items-center justify-center">
                    <div className="-rotate-24 flex flex-col items-center gap-6 opacity-30 select-none">
                      <span className="text-white text-xs sm:text-sm font-bold tracking-[0.35em] uppercase whitespace-nowrap drop-shadow">
                        ISHU DIGITAL PHOTO STUDIO
                      </span>
                      <span className="text-white text-xs sm:text-sm font-bold tracking-[0.35em] uppercase whitespace-nowrap drop-shadow">
                        ISHU DIGITAL PHOTO STUDIO
                      </span>
                    </div>
                  </div>

                  {/* Transparent Shield Layer to prevent long-press save on mobile */}
                  <div className="absolute inset-0 bg-transparent" />

                  {/* Top Saved Badge */}
                  {isAlreadySaved && (
                    <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-emerald-600/90 text-white text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 shadow">
                      <Check className="w-3 h-3" /> Saved
                    </span>
                  )}

                  {/* Bottom Bar */}
                  <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-4 flex items-center justify-between text-white">
                    <div>
                      <p className="font-serif-luxury text-lg font-semibold">{photo.title}</p>
                      <p className="text-[10px] uppercase tracking-widest text-[#D4AF37]">Tap for Full HD & Save</p>
                    </div>
                    <span className="p-2 rounded-full bg-white/15 backdrop-blur-md">
                      <Eye className="w-4 h-4 text-[#D4AF37]" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* =====================================================================
          VIEW 3: SECRET ADMIN DASHBOARD (OWNER CONTROL PANEL)
         ===================================================================== */}
      {activeView === 'admin' && isAdminAuthenticated && (
        <section className="min-h-[85vh] py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className={`p-6 sm:p-8 rounded-3xl border mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 ${bgCard}`}>
            <div>
              <span className={`text-xs uppercase tracking-[0.28em] font-semibold ${goldText}`}>
                Owner Control Center
              </span>
              <h1 className="font-serif-luxury text-3xl sm:text-4xl font-bold mt-1">
                Ishu Digital Admin Dashboard
              </h1>
              <p className={`text-xs mt-1 ${textMuted}`}>
                Manage Private Client Folders, 30-Download Quotas, Public Portfolio & Packages
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setActiveView('home')}
                className={`px-4 py-2.5 rounded-xl border text-xs font-semibold uppercase tracking-wider ${goldBorder}`}
              >
                View Live Website
              </button>
              <button
                onClick={() => {
                  setIsAdminAuthenticated(false);
                  setActiveView('home');
                  showToast('Admin session locked.');
                }}
                className="px-4 py-2.5 rounded-xl bg-red-500/15 border border-red-500/40 text-red-400 text-xs font-semibold uppercase tracking-wider"
              >
                Exit Admin
              </button>
            </div>
          </div>

          {/* Admin Navigation Tabs */}
          <div className="flex flex-wrap gap-2 mb-8">
            {[
              { id: 'clients', label: '1. Clients & Private Galleries', icon: FolderPlus },
              { id: 'portfolio', label: '2. Public Portfolio Photos', icon: ImageIcon },
              { id: 'packages', label: '3. Packages & Studio Text', icon: Edit3 },
              { id: 'inquiries', label: `4. Shoot Inquiries (${inquiries.length})`, icon: Mail },
              { id: 'security', label: '5. Change Admin ID & Password', icon: Lock }
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => setAdminTab(t.id)}
                  className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-xs font-bold uppercase tracking-wider transition-all ${
                    adminTab === t.id ? `${goldBg} shadow-lg` : `${bgCard} hover:border-[#D4AF37]`
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          {/* TAB 1: CLIENT & PRIVATE GALLERY MANAGER */}
          {adminTab === 'clients' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left: Create New Client Account & Folder */}
              <div className={`lg:col-span-5 p-6 rounded-3xl border space-y-6 ${bgCard}`}>
                <h2 className="font-serif-luxury text-2xl font-bold flex items-center gap-2">
                  <FolderPlus className={`w-5 h-5 ${goldText}`} />
                  <span>Naya Client Folder & Login Banayein</span>
                </h2>
                <form onSubmit={handleCreateClient} className="space-y-4 text-sm">
                  <div>
                    <label className="block text-xs uppercase tracking-wider font-semibold mb-1.5">Client Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Amit & Pooja"
                      value={newClientForm.clientName}
                      onChange={(e) => setNewClientForm({ ...newClientForm, clientName: e.target.value })}
                      className={`w-full px-4 py-3 rounded-xl border ${bgSubtle} ${goldBorder}`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider font-semibold mb-1.5">Shoot Folder Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Amit & Pooja Wedding Rewari"
                      value={newClientForm.folderName}
                      onChange={(e) => setNewClientForm({ ...newClientForm, folderName: e.target.value })}
                      className={`w-full px-4 py-3 rounded-xl border ${bgSubtle} ${goldBorder}`}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs uppercase tracking-wider font-semibold mb-1.5">Login ID *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. amit2026"
                        value={newClientForm.clientId}
                        onChange={(e) => setNewClientForm({ ...newClientForm, clientId: e.target.value })}
                        className={`w-full px-4 py-3 rounded-xl border ${bgSubtle} ${goldBorder}`}
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-wider font-semibold mb-1.5">Password *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. pass8899"
                        value={newClientForm.password}
                        onChange={(e) => setNewClientForm({ ...newClientForm, password: e.target.value })}
                        className={`w-full px-4 py-3 rounded-xl border ${bgSubtle} ${goldBorder}`}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs uppercase tracking-wider font-semibold mb-1.5">Event Date</label>
                      <input
                        type="date"
                        value={newClientForm.eventDate}
                        onChange={(e) => setNewClientForm({ ...newClientForm, eventDate: e.target.value })}
                        className={`w-full px-4 py-3 rounded-xl border ${bgSubtle} ${goldBorder}`}
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-wider font-semibold mb-1.5">Free Download Limit</label>
                      <input
                        type="number"
                        min={1}
                        max={500}
                        value={newClientForm.maxDownloads}
                        onChange={(e) => setNewClientForm({ ...newClientForm, maxDownloads: e.target.value })}
                        className={`w-full px-4 py-3 rounded-xl border ${bgSubtle} ${goldBorder}`}
                      />
                    </div>
                  </div>
                  <button type="submit" className={`w-full py-3.5 rounded-xl text-xs font-bold uppercase tracking-widest ${goldBg}`}>
                    Create Client ID & Folder
                  </button>
                </form>

                {/* Active Clients List with Reset 30-Limit, Copy Credentials & Delete Folder */}
                <div className="pt-4 border-t border-current/10 space-y-3">
                  <h3 className="text-xs uppercase tracking-widest font-bold opacity-80">Existing Client Accounts ({clients.length})</h3>
                  {clients.map((c) => (
                    <div
                      key={c.id}
                      onClick={() => setSelectedAdminClientId(c.id)}
                      className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                        selectedAdminClientId === c.id ? 'border-[#D4AF37] bg-[#D4AF37]/10' : bgSubtle
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-bold text-sm">{c.folderName}</p>
                          <p className={`text-xs mt-0.5 ${textMuted}`}>
                            ID: <span className="font-mono font-semibold text-current">{c.clientId}</span> | Pass: <span className="font-mono font-semibold text-current">{c.password}</span>
                          </p>
                          <p className="text-xs mt-1">
                            Photos: <strong>{c.photos.length}</strong> • Downloads Used: <strong className={goldText}>{c.downloadedPhotoIds.length}/{c.maxDownloads}</strong>
                          </p>
                        </div>
                        <div className="flex flex-col gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleResetClientLimit(c.id);
                            }}
                            className="flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-[#D4AF37]/20 hover:bg-[#D4AF37]/30 text-[#D4AF37] text-[11px] font-semibold"
                            title="Reset 30-photo download counter back to 0 used"
                          >
                            <RefreshCw className="w-3 h-3" />
                            <span>Reset Limit</span>
                          </button>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleCopyClientCredentials(c);
                              }}
                              className="flex-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-semibold"
                              title="Copy ID & Password for WhatsApp"
                            >
                              Copy ID
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteClientFolder(c.id);
                              }}
                              className="p-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/30 text-red-400"
                              title="Delete Client Folder"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: Upload HD Photos into Selected Client Folder */}
              <div className={`lg:col-span-7 p-6 rounded-3xl border space-y-6 ${bgCard}`}>
                {(() => {
                  const targetClient = clients.find((c) => c.id === selectedAdminClientId) || clients[0];
                  if (!targetClient) return null;
                  return (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-current/10 pb-4">
                        <div>
                          <span className={`text-[11px] uppercase tracking-widest font-semibold ${goldText}`}>
                            Selected Client Folder
                          </span>
                          <h2 className="font-serif-luxury text-2xl font-bold">{targetClient.folderName}</h2>
                        </div>
                        <button
                          onClick={() => {
                            setLoggedInClientId(targetClient.id);
                            setActiveView('client-gallery');
                          }}
                          className={`px-4 py-2 rounded-xl border text-xs font-semibold uppercase tracking-wider ${goldBorder}`}
                        >
                          Preview As Client
                        </button>
                      </div>

                      {/* Upload From Device OR Image URL */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <label className={`flex flex-col items-center justify-center p-5 rounded-2xl border-2 border-dashed cursor-pointer hover:border-[#D4AF37] transition-colors ${bgSubtle} ${goldBorder}`}>
                          <Upload className={`w-6 h-6 mb-2 ${goldText}`} />
                          <span className="text-xs font-bold uppercase tracking-wider">Upload HD Files (Device)</span>
                          <span className={`text-[11px] mt-1 ${textMuted}`}>Select multiple JPG/PNG photos</span>
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={handleClientLocalFileUpload}
                            className="hidden"
                          />
                        </label>

                        <form onSubmit={handleAddPhotoToClient} className="space-y-2.5">
                          <input
                            type="text"
                            placeholder="Photo Title (Optional)"
                            value={newClientPhoto.title}
                            onChange={(e) => setNewClientPhoto({ ...newClientPhoto, title: e.target.value })}
                            className={`w-full px-3.5 py-2.5 rounded-xl border text-xs ${bgSubtle} ${goldBorder}`}
                          />
                          <input
                            type="url"
                            required
                            placeholder="Paste High-Res Image URL (https://...)"
                            value={newClientPhoto.url}
                            onChange={(e) => setNewClientPhoto({ ...newClientPhoto, url: e.target.value })}
                            className={`w-full px-3.5 py-2.5 rounded-xl border text-xs ${bgSubtle} ${goldBorder}`}
                          />
                          <button type="submit" className={`w-full py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider ${goldBg}`}>
                            + Add Photo URL to Folder
                          </button>
                        </form>
                      </div>

                      {/* Client Folder Photos Preview Grid */}
                      <div>
                        <h3 className="text-xs uppercase tracking-widest font-bold mb-3 opacity-80">
                          Photos Inside Folder ({targetClient.photos.length})
                        </h3>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 max-h-[420px] overflow-y-auto pr-1">
                          {targetClient.photos.map((p) => (
                            <div key={p.id} className="relative group aspect-square rounded-xl overflow-hidden border border-current/15">
                              <img src={p.url} alt={p.title} className="w-full h-full object-cover" />
                              <button
                                onClick={() => {
                                  const updated = clients.map((c) =>
                                    c.id === targetClient.id
                                      ? { ...c, photos: c.photos.filter((item) => item.id !== p.id) }
                                      : c
                                  );
                                  setClients(updated);
                                  syncToCloud({ clients: updated });
                                }}
                                className="absolute top-2 right-2 p-1.5 rounded-lg bg-red-600 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                                title="Delete Photo"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                              <div className="absolute bottom-0 inset-x-0 bg-black/70 p-2 text-[11px] text-white truncate">
                                {p.title}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </>
                  );
                })()}
              </div>
            </div>
          )}

          {/* TAB 2: PUBLIC PORTFOLIO MANAGER */}
          {adminTab === 'portfolio' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <form onSubmit={handleAddPortfolioPhoto} className={`lg:col-span-4 p-6 rounded-3xl border space-y-4 h-fit ${bgCard}`}>
                <h2 className="font-serif-luxury text-2xl font-bold">Add Public Portfolio Photo</h2>
                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold mb-1.5">Photo Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Royal Bride Portrait"
                    value={newPortfolioItem.title}
                    onChange={(e) => setNewPortfolioItem({ ...newPortfolioItem, title: e.target.value })}
                    className={`w-full px-4 py-3 rounded-xl border text-sm ${bgSubtle} ${goldBorder}`}
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold mb-1.5">Category</label>
                  <select
                    value={newPortfolioItem.category}
                    onChange={(e) => setNewPortfolioItem({ ...newPortfolioItem, category: e.target.value })}
                    className={`w-full px-4 py-3 rounded-xl border text-sm ${bgSubtle} ${goldBorder}`}
                  >
                    <option value="Weddings">Weddings</option>
                    <option value="Pre-Wedding">Pre-Wedding</option>
                    <option value="Portraits">Portraits</option>
                    <option value="Events">Events</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold mb-1.5">Image URL or Upload</label>
                  <input
                    type="text"
                    required
                    placeholder="https://..."
                    value={newPortfolioItem.url}
                    onChange={(e) => setNewPortfolioItem({ ...newPortfolioItem, url: e.target.value })}
                    className={`w-full px-4 py-3 rounded-xl border text-sm mb-2 ${bgSubtle} ${goldBorder}`}
                  />
                  <input type="file" accept="image/*" onChange={handlePortfolioLocalUpload} className="text-xs" />
                </div>
                <button type="submit" className={`w-full py-3.5 rounded-xl text-xs font-bold uppercase tracking-widest ${goldBg}`}>
                  Publish to Portfolio
                </button>
              </form>

              <div className={`lg:col-span-8 p-6 rounded-3xl border ${bgCard}`}>
                <h2 className="font-serif-luxury text-2xl font-bold mb-5">Manage Public Gallery ({portfolio.length})</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {portfolio.map((item, idx) => (
                    <div key={item.id} className="relative group aspect-[3/4] rounded-2xl overflow-hidden border border-current/15">
                      <img src={item.url} alt={item.title} className="w-full h-full object-cover" />
                      <button
                        onClick={() => handleDeletePortfolio(item.id)}
                        className="absolute top-2.5 right-2.5 p-2 rounded-full bg-red-600 text-white shadow-lg opacity-90 hover:scale-110 transition-transform"
                        title="Remove from Portfolio"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/95 via-black/75 to-transparent p-3 text-white space-y-1.5">
                        <select
                          value={item.category}
                          onChange={(e) => {
                            const updated = portfolio.map((p, i) =>
                              i === idx ? { ...p, category: e.target.value } : p
                            );
                            setPortfolio(updated);
                            syncToCloud({ portfolio: updated });
                          }}
                          className="bg-black/70 border border-[#D4AF37]/40 rounded px-2 py-0.5 text-[10px] uppercase tracking-wider text-[#D4AF37]"
                        >
                          <option value="Weddings">Weddings</option>
                          <option value="Pre-Wedding">Pre-Wedding</option>
                          <option value="Portraits">Portraits</option>
                          <option value="Events">Events</option>
                        </select>
                        <input
                          type="text"
                          value={item.title}
                          onChange={(e) => {
                            const updated = portfolio.map((p, i) =>
                              i === idx ? { ...p, title: e.target.value } : p
                            );
                            setPortfolio(updated);
                            syncToCloud({ portfolio: updated });
                          }}
                          className="w-full bg-transparent border-b border-white/25 focus:border-[#D4AF37] text-xs font-semibold focus:outline-none"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: PACKAGES & STUDIO TEXT EDITOR */}
          {adminTab === 'packages' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className={`lg:col-span-8 p-6 rounded-3xl border space-y-4 ${bgCard}`}>
                  <h2 className="font-serif-luxury text-2xl font-bold">Website Tagline, Hero Slideshow & About Story</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs uppercase tracking-wider font-semibold mb-1.5">Hero Tagline</label>
                      <input
                        type="text"
                        value={siteConfig.tagline}
                        onChange={(e) => {
                          const updated = { ...siteConfig, tagline: e.target.value };
                          setSiteConfig(updated);
                          syncToCloud({ siteConfig: updated });
                        }}
                        className={`w-full px-4 py-3 rounded-xl border text-sm ${bgSubtle} ${goldBorder}`}
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-wider font-semibold mb-1.5">Studio Address</label>
                      <input
                        type="text"
                        value={siteConfig.address}
                        onChange={(e) => {
                          const updated = { ...siteConfig, address: e.target.value };
                          setSiteConfig(updated);
                          syncToCloud({ siteConfig: updated });
                        }}
                        className={`w-full px-4 py-3 rounded-xl border text-sm ${bgSubtle} ${goldBorder}`}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider font-semibold mb-1.5">About Rakesh Kumar Story</label>
                    <textarea
                      rows={3}
                      value={siteConfig.aboutStory}
                      onChange={(e) => {
                        const updated = { ...siteConfig, aboutStory: e.target.value };
                        setSiteConfig(updated);
                        syncToCloud({ siteConfig: updated });
                      }}
                      className={`w-full px-4 py-3 rounded-xl border text-sm ${bgSubtle} ${goldBorder}`}
                    />
                  </div>
                  {/* Hero Slideshow Image Quick Add */}
                  <div className="pt-2 border-t border-current/10">
                    <label className="block text-xs uppercase tracking-wider font-semibold mb-2">
                      Hero Slideshow Images ({siteConfig.heroSlides.length})
                    </label>
                    <div className="flex flex-wrap gap-3 mb-3">
                      {siteConfig.heroSlides.map((s, idx) => (
                        <div key={idx} className="relative w-24 h-14 rounded-lg overflow-hidden border border-current/20">
                          <img src={s.url} alt={s.title} className="w-full h-full object-cover" />
                          {siteConfig.heroSlides.length > 1 && (
                            <button
                              type="button"
                              onClick={() => {
                                const updated = {
                                  ...siteConfig,
                                  heroSlides: siteConfig.heroSlides.filter((_, i) => i !== idx)
                                };
                                setSiteConfig(updated);
                                syncToCloud({ siteConfig: updated });
                              }}
                              className="absolute top-0.5 right-0.5 p-0.5 rounded bg-red-600 text-white"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="url"
                        placeholder="Add new Hero Banner Image URL (https://...)"
                        value={newHeroSlideUrl}
                        onChange={(e) => setNewHeroSlideUrl(e.target.value)}
                        className={`flex-1 px-3.5 py-2.5 rounded-xl border text-xs ${bgSubtle} ${goldBorder}`}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!newHeroSlideUrl.trim()) return;
                          const updated = {
                            ...siteConfig,
                            heroSlides: [
                              ...siteConfig.heroSlides,
                              {
                                url: newHeroSlideUrl.trim(),
                                title: 'Ishu Digital Signature',
                                subtitle: 'Luxury Photography & Cinema'
                              }
                            ]
                          };
                          setSiteConfig(updated);
                          setNewHeroSlideUrl('');
                          syncToCloud({ siteConfig: updated });
                          showToast('Nayi Hero Slideshow photo add ho gayi!');
                        }}
                        className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider ${goldBg}`}
                      >
                        + Add Slide
                      </button>
                    </div>
                  </div>
                </div>

                {/* Admin Security Password Update Card */}
                <form onSubmit={handleUpdateAdminPassword} className={`lg:col-span-4 p-6 rounded-3xl border space-y-4 h-fit ${bgCard}`}>
                  <h2 className="font-serif-luxury text-2xl font-bold flex items-center gap-2">
                    <Lock className={`w-5 h-5 ${goldText}`} />
                    <span>Admin ID & Password Badlein</span>
                  </h2>
                  <p className={`text-xs ${textMuted}`}>
                    Current Admin ID: <strong className="text-current">{adminCredentialsStored.username}</strong>
                  </p>
                  <div>
                    <label className="block text-xs uppercase tracking-wider font-semibold mb-1.5">New Admin Login ID</label>
                    <input
                      type="text"
                      placeholder={`Current: ${adminCredentialsStored.username}`}
                      value={newAdminUserInput}
                      onChange={(e) => setNewAdminUserInput(e.target.value)}
                      className={`w-full px-4 py-3 rounded-xl border text-sm ${bgSubtle} ${goldBorder}`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider font-semibold mb-1.5">New Admin Password</label>
                    <div className="relative">
                      <input
                        type={showNewAdminPass ? 'text' : 'password'}
                        placeholder="Enter new password (leave blank to keep)"
                        value={newAdminPassInput}
                        onChange={(e) => setNewAdminPassInput(e.target.value)}
                        className={`w-full px-4 py-3 pr-11 rounded-xl border text-sm ${bgSubtle} ${goldBorder}`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewAdminPass(!showNewAdminPass)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 opacity-70 hover:opacity-100"
                      >
                        {showNewAdminPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <button type="submit" className={`w-full py-3 rounded-xl text-xs font-bold uppercase tracking-widest ${goldBg}`}>
                    Save New Admin ID & Password
                  </button>
                </form>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {packages.map((pkg, idx) => (
                  <div key={pkg.id} className={`p-6 rounded-3xl border space-y-3 ${bgCard}`}>
                    <h3 className={`font-serif-luxury text-2xl font-bold ${goldText}`}>{pkg.name} Package</h3>
                    <div>
                      <label className="text-[11px] uppercase tracking-wider opacity-75">Price</label>
                      <input
                        type="text"
                        value={pkg.price}
                        onChange={(e) => {
                          const updated = packages.map((p, i) => (i === idx ? { ...p, price: e.target.value } : p));
                          setPackages(updated);
                          syncToCloud({ packages: updated });
                        }}
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-sm mt-1 ${bgSubtle} ${goldBorder}`}
                      />
                    </div>
                    <div>
                      <label className="text-[11px] uppercase tracking-wider opacity-75">Coverage Hours</label>
                      <input
                        type="text"
                        value={pkg.hours}
                        onChange={(e) => {
                          const updated = packages.map((p, i) => (i === idx ? { ...p, hours: e.target.value } : p));
                          setPackages(updated);
                          syncToCloud({ packages: updated });
                        }}
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-sm mt-1 ${bgSubtle} ${goldBorder}`}
                      />
                    </div>
                    <div>
                      <label className="text-[11px] uppercase tracking-wider opacity-75">Edited Photos Count</label>
                      <input
                        type="text"
                        value={pkg.editedPhotos}
                        onChange={(e) => {
                          const updated = packages.map((p, i) => (i === idx ? { ...p, editedPhotos: e.target.value } : p));
                          setPackages(updated);
                          syncToCloud({ packages: updated });
                        }}
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-sm mt-1 ${bgSubtle} ${goldBorder}`}
                      />
                    </div>
                    <div>
                      <label className="text-[11px] uppercase tracking-wider opacity-75">Album Details</label>
                      <input
                        type="text"
                        value={pkg.albumDetails}
                        onChange={(e) => {
                          const updated = packages.map((p, i) => (i === idx ? { ...p, albumDetails: e.target.value } : p));
                          setPackages(updated);
                          syncToCloud({ packages: updated });
                        }}
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-sm mt-1 ${bgSubtle} ${goldBorder}`}
                      />
                    </div>
                    {/* Editable Bullet Features List */}
                    <div className="pt-2 border-t border-current/10 space-y-2">
                      <label className="text-[11px] uppercase tracking-wider opacity-75 block">Included Deliverables</label>
                      {pkg.features.map((feat, fIdx) => (
                        <div key={fIdx} className="flex items-center justify-between gap-2 text-xs bg-current/5 px-2.5 py-1.5 rounded-lg">
                          <span className="truncate">{feat}</span>
                          <button
                            type="button"
                            onClick={() => {
                              const updated = packages.map((p, i) =>
                                i === idx ? { ...p, features: p.features.filter((_, fi) => fi !== fIdx) } : p
                              );
                              setPackages(updated);
                              syncToCloud({ packages: updated });
                            }}
                            className="text-red-400 hover:text-red-300 shrink-0"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          placeholder="Add feature..."
                          value={newFeatureInputs[pkg.id] || ''}
                          onChange={(e) =>
                            setNewFeatureInputs({ ...newFeatureInputs, [pkg.id]: e.target.value })
                          }
                          className={`flex-1 px-2.5 py-1.5 rounded-lg border text-xs ${bgSubtle} ${goldBorder}`}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const val = (newFeatureInputs[pkg.id] || '').trim();
                            if (!val) return;
                            const updated = packages.map((p, i) =>
                              i === idx ? { ...p, features: [...p.features, val] } : p
                            );
                            setPackages(updated);
                            setNewFeatureInputs({ ...newFeatureInputs, [pkg.id]: '' });
                            syncToCloud({ packages: updated });
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold ${goldBg}`}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: CLIENT SHOOT INQUIRIES */}
          {adminTab === 'inquiries' && (
            <div className={`p-6 rounded-3xl border ${bgCard}`}>
              <h2 className="font-serif-luxury text-2xl font-bold mb-6">Received Booking Inquiries</h2>
              <div className="space-y-4">
                {inquiries.map((inq) => (
                  <div key={inq.id} className={`p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${bgSubtle} ${goldBorder}`}>
                    <div>
                      <p className="font-bold text-base">{inq.name} • <span className={goldText}>{inq.eventType}</span></p>
                      <p className={`text-xs mt-1 ${textMuted}`}>
                        Phone: <strong className="text-current">{inq.phone}</strong> • Date: {inq.eventDate || 'Flexible'} • Location: {inq.location || 'Not specified'}
                      </p>
                    </div>
                    <a
                      href={`https://wa.me/91${inq.phone.replace(/\D/g, '')}?text=${encodeURIComponent(
                        `Namaste ${inq.name} ji, Ishu Digital Photo Studio se Rakesh Kumar. Aapki ${inq.eventType} inquiry mili hai.`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1E9E54] text-white text-xs font-semibold"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Reply on WhatsApp</span>
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: DEDICATED CHANGE ADMIN PASSWORD & SECURITY PANEL */}
          {adminTab === 'security' && (
            <div className="max-w-xl mx-auto">
              <form onSubmit={handleUpdateAdminPassword} className={`p-8 rounded-3xl border space-y-5 shadow-xl ${bgCard}`}>
                <div className="flex items-center gap-3">
                  <div className={`w-11 h-11 rounded-2xl flex items-center justify-center border ${goldBorder} bg-[#D4AF37]/10`}>
                    <Lock className={`w-5 h-5 ${goldText}`} />
                  </div>
                  <div>
                    <h2 className="font-serif-luxury text-3xl font-bold">Change Admin ID & Password</h2>
                    <p className={`text-xs ${textMuted}`}>
                      Aap kabhi bhi apna Admin Login ID aur Password alag-alag ya ek saath badal sakte hain.
                    </p>
                  </div>
                </div>

                <div className={`p-4 rounded-2xl text-xs space-y-1 ${bgSubtle}`}>
                  <p>Active Admin Login ID: <strong className={goldText}>{adminCredentialsStored.username}</strong></p>
                  <p>Active Admin Password: <strong className={goldText}>{adminCredentialsStored.password}</strong></p>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold mb-1.5">
                    New Admin Login ID (Username)
                  </label>
                  <input
                    type="text"
                    placeholder={`Current ID: ${adminCredentialsStored.username}`}
                    value={newAdminUserInput}
                    onChange={(e) => setNewAdminUserInput(e.target.value)}
                    className={`w-full px-4 py-3.5 rounded-xl border text-sm ${bgSubtle} ${goldBorder}`}
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold mb-1.5">
                    New Admin Password
                  </label>
                  <div className="relative">
                    <input
                      type={showNewAdminPass ? 'text' : 'password'}
                      placeholder="Naya password dalein (ya purana rakhne ke liye khali chhodein)"
                      value={newAdminPassInput}
                      onChange={(e) => setNewAdminPassInput(e.target.value)}
                      className={`w-full px-4 py-3.5 pr-12 rounded-xl border text-sm ${bgSubtle} ${goldBorder}`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewAdminPass(!showNewAdminPass)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 opacity-70 hover:opacity-100"
                      title={showNewAdminPass ? 'Hide Password' : 'Show Password'}
                    >
                      {showNewAdminPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button type="submit" className={`w-full py-4 rounded-xl text-xs font-bold uppercase tracking-[0.2em] shadow-lg ${goldBg}`}>
                  Update Admin ID & Password Now
                </button>
              </form>
            </div>
          )}
        </section>
      )}

      {/* =====================================================================
          PUBLIC PORTFOLIO LIGHTBOX MODAL
         ===================================================================== */}
      {publicLightboxPhoto && (
        <div
          onClick={() => setPublicLightboxPhoto(null)}
          className="fixed inset-0 z-[80] bg-black/92 backdrop-blur-xl flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-5xl w-full flex flex-col items-center"
          >
            <button
              onClick={() => setPublicLightboxPhoto(null)}
              className="self-end mb-3 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white"
            >
              <X className="w-6 h-6" />
            </button>
            <img
              src={publicLightboxPhoto.url}
              alt={publicLightboxPhoto.title}
              className="max-h-[78vh] w-auto rounded-2xl shadow-2xl object-contain"
            />
            <div className="mt-4 text-center text-white">
              <span className="text-xs uppercase tracking-[0.25em] text-[#D4AF37]">
                {publicLightboxPhoto.category}
              </span>
              <h4 className="font-serif-luxury text-2xl font-bold mt-1">
                {publicLightboxPhoto.title}
              </h4>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          FULL-SCREEN PRIVATE CLIENT LIGHTBOX WITH CORNER 'SAVE PHOTO' & 30-LIMIT
         ===================================================================== */}
      {activeView === 'client-gallery' && activeClient && privateLightboxIndex !== null && activeClient.photos[privateLightboxIndex] && (
        <div
          onContextMenu={(e) => e.preventDefault()}
          className={`fixed inset-0 z-[85] bg-black/96 backdrop-blur-2xl flex flex-col justify-between p-4 sm:p-6 select-none transition-all ${
            securityBlurActive ? 'blur-3xl opacity-0 pointer-events-none' : ''
          }`}
        >
          {/* Top Bar: Counter + Corner 'Save Photo' Button + Close */}
          <div className="flex flex-wrap items-center justify-between gap-3 z-20">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setPrivateLightboxIndex(null)}
                className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white"
                title="Close Lightbox"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="text-white">
                <p className="font-serif-luxury text-lg sm:text-xl font-bold leading-none">
                  {activeClient.photos[privateLightboxIndex].title}
                </p>
                <p className="text-[11px] text-[#D4AF37] mt-1">
                  Photo {privateLightboxIndex + 1} of {activeClient.photos.length} •{' '}
                  <strong>
                    Downloads left: {Math.max(0, activeClient.maxDownloads - activeClient.downloadedPhotoIds.length)}/{activeClient.maxDownloads}
                  </strong>
                </p>
              </div>
            </div>

            {/* TOP-RIGHT CORNER OFFICIAL 'SAVE PHOTO' BUTTON */}
            {(() => {
              const currentPhoto = activeClient.photos[privateLightboxIndex];
              const alreadySaved = activeClient.downloadedPhotoIds.includes(currentPhoto.id);
              const left = Math.max(0, activeClient.maxDownloads - activeClient.downloadedPhotoIds.length);
              const limitReached = !alreadySaved && left <= 0;

              return (
                <div className="flex items-center gap-3">
                  {limitReached ? (
                    <div className="px-4 py-2.5 rounded-full bg-red-950 border border-red-500/60 text-red-200 text-xs font-semibold">
                      Free Download Limit Poori (0/{activeClient.maxDownloads} left)
                    </div>
                  ) : (
                    <button
                      onClick={() => handleSavePrivatePhoto(currentPhoto)}
                      disabled={downloadingPhotoId === currentPhoto.id}
                      className={`flex items-center gap-2 px-5 py-3 rounded-full text-xs sm:text-sm font-bold uppercase tracking-wider shadow-2xl transition-transform hover:scale-105 ${goldBg}`}
                    >
                      <Download className="w-4 h-4" />
                      <span>
                        {downloadingPhotoId === currentPhoto.id
                          ? 'Saving Clean HD...'
                          : alreadySaved
                          ? 'Save Photo Again (Free)'
                          : 'Save Photo (Download HD)'}
                      </span>
                    </button>
                  )}
                </div>
              );
            })()}
          </div>

          {/* Center Protected Full HD Image with Transparent Watermark Overlay */}
          <div className="relative flex-1 flex items-center justify-center my-3 overflow-hidden protected-media">
            <img
              src={activeClient.photos[privateLightboxIndex].url}
              alt={activeClient.photos[privateLightboxIndex].title}
              draggable={false}
              onDragStart={(e) => e.preventDefault()}
              className="max-h-[76vh] max-w-full object-contain rounded-lg pointer-events-none shadow-2xl"
            />

            {/* Diagonal Transparent Studio Watermark (Removed automatically on official Save Photo download) */}
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-hidden">
              <div className="-rotate-24 space-y-12 opacity-30 text-center">
                <p className="text-white text-sm sm:text-xl font-bold tracking-[0.4em] uppercase whitespace-nowrap">
                  ISHU DIGITAL PHOTO STUDIO • PREVIEW ONLY
                </p>
                <p className="text-white text-sm sm:text-xl font-bold tracking-[0.4em] uppercase whitespace-nowrap">
                  ISHU DIGITAL PHOTO STUDIO • PREVIEW ONLY
                </p>
              </div>
            </div>

            {/* Prev / Next Navigation Buttons */}
            {activeClient.photos.length > 1 && (
              <>
                <button
                  onClick={() =>
                    setPrivateLightboxIndex((prev) =>
                      prev === 0 ? activeClient.photos.length - 1 : prev - 1
                    )
                  }
                  className="absolute left-2 sm:left-6 p-3 rounded-full bg-black/60 hover:bg-black/80 text-white border border-white/20"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  onClick={() =>
                    setPrivateLightboxIndex((prev) =>
                      prev === activeClient.photos.length - 1 ? 0 : prev + 1
                    )
                  }
                  className="absolute right-2 sm:right-6 p-3 rounded-full bg-black/60 hover:bg-black/80 text-white border border-white/20"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}
          </div>

          {/* Bottom Security Notice */}
          <div className="text-center text-[11px] text-neutral-400">
            Watermark sirf preview ke liye hai. Corner wale <span className="text-[#D4AF37] font-semibold">“Save Photo”</span> button se bina watermark ki Original Full HD file save hogi.
          </div>
        </div>
      )}

      {/* =====================================================================
          CLIENT LOGIN MODAL (STRICT: NO PUBLIC SIGN-UP)
         ===================================================================== */}
      {clientLoginModalOpen && (
        <div className="fixed inset-0 z-[75] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className={`relative w-full max-w-md rounded-3xl p-8 border shadow-2xl ${bgCard}`}>
            <button
              onClick={() => {
                setClientLoginModalOpen(false);
                setClientLoginError('');
              }}
              className="absolute top-5 right-5 p-2 rounded-full opacity-70 hover:opacity-100"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center mb-6">
              <div className={`w-12 h-12 rounded-full mx-auto flex items-center justify-center border ${goldBorder} bg-[#D4AF37]/10 mb-3`}>
                <Lock className={`w-5 h-5 ${goldText}`} />
              </div>
              <h3 className="font-serif-luxury text-3xl font-bold">Private Client Gallery</h3>
              <p className={`text-xs mt-1.5 ${textMuted}`}>
                Sirf Ishu Digital Photo Studio dwara di gayi Client ID aur Password se login karein.
              </p>
            </div>

            {clientLoginError && (
              <div className="mb-4 p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-red-400 text-xs">
                {clientLoginError}
              </div>
            )}

            <form onSubmit={handleClientLogin} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-1.5">Client Login ID</label>
                <input
                  type="text"
                  required
                  placeholder="Enter Client ID"
                  value={clientCreds.clientId}
                  onChange={(e) => setClientCreds({ ...clientCreds, clientId: e.target.value })}
                  className={`w-full px-4 py-3.5 rounded-xl border text-sm focus:outline-none focus:border-[#D4AF37] ${bgSubtle} ${goldBorder}`}
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-1.5">Password</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={clientCreds.password}
                  onChange={(e) => setClientCreds({ ...clientCreds, password: e.target.value })}
                  className={`w-full px-4 py-3.5 rounded-xl border text-sm focus:outline-none focus:border-[#D4AF37] ${bgSubtle} ${goldBorder}`}
                />
              </div>

              <button type="submit" className={`w-full py-3.5 rounded-xl text-xs font-bold uppercase tracking-[0.2em] shadow-lg ${goldBg}`}>
                Access My Private Gallery
              </button>
            </form>

            {/* Quick Demo Helper & Switch to Owner Admin Login */}
            <div className={`mt-5 pt-4 border-t border-current/10 space-y-3 text-xs ${textMuted}`}>
              <div className="flex items-center justify-between">
                <span>Demo Client Test:</span>
                <button
                  type="button"
                  onClick={() => setClientCreds({ clientId: 'client01', password: 'ishu2026' })}
                  className={`font-semibold underline ${goldText}`}
                >
                  Fill Demo ID (client01 / ishu2026)
                </button>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-current/10">
                <span>Studio Owner (Rakesh Kumar)?</span>
                <button
                  type="button"
                  onClick={() => {
                    setClientLoginModalOpen(false);
                    if (isAdminAuthenticated) {
                      setActiveView('admin');
                    } else {
                      setAdminLoginModalOpen(true);
                    }
                  }}
                  className={`inline-flex items-center gap-1 font-bold uppercase tracking-wider ${goldText}`}
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>Admin Access</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          SECRET ADMIN LOGIN MODAL
         ===================================================================== */}
      {adminLoginModalOpen && (
        <div className="fixed inset-0 z-[75] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className={`relative w-full max-w-md rounded-3xl p-8 border shadow-2xl ${bgCard}`}>
            <button
              onClick={() => {
                setAdminLoginModalOpen(false);
                setAdminLoginError('');
              }}
              className="absolute top-5 right-5 p-2 rounded-full opacity-70 hover:opacity-100"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center mb-6">
              <div className={`w-12 h-12 rounded-full mx-auto flex items-center justify-center border ${goldBorder} bg-[#D4AF37]/10 mb-3`}>
                <Shield className={`w-5 h-5 ${goldText}`} />
              </div>
              <h3 className="font-serif-luxury text-3xl font-bold">Studio Admin Portal</h3>
              <p className={`text-xs mt-1 ${textMuted}`}>Restricted to Rakesh Kumar (Owner)</p>
            </div>

            {adminLoginError && (
              <div className="mb-4 p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-red-400 text-xs">
                {adminLoginError}
              </div>
            )}

            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-1.5">Admin Username</label>
                <input
                  type="text"
                  required
                  value={adminCreds.username}
                  onChange={(e) => setAdminCreds({ ...adminCreds, username: e.target.value })}
                  className={`w-full px-4 py-3 rounded-xl border text-sm ${bgSubtle} ${goldBorder}`}
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-1.5">Admin Password</label>
                <input
                  type="password"
                  required
                  value={adminCreds.password}
                  onChange={(e) => setAdminCreds({ ...adminCreds, password: e.target.value })}
                  className={`w-full px-4 py-3 rounded-xl border text-sm ${bgSubtle} ${goldBorder}`}
                />
              </div>
              <button type="submit" className={`w-full py-3.5 rounded-xl text-xs font-bold uppercase tracking-widest ${goldBg}`}>
                Unlock Admin Dashboard
              </button>
            </form>

            <div className={`mt-5 pt-4 border-t border-current/10 flex items-center justify-between text-xs ${textMuted}`}>
              <span>Owner Quick Fill:</span>
              <button
                type="button"
                onClick={() =>
                  setAdminCreds({
                    username: adminCredentialsStored.username,
                    password: adminCredentialsStored.password
                  })
                }
                className={`font-semibold underline ${goldText}`}
              >
                Auto-Fill Admin ({adminCredentialsStored.username} / {adminCredentialsStored.password})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- LUXURY FOOTER WITH DISCREET ADMIN PORTAL TRIGGER --- */}
      <footer className={`border-t py-12 px-4 sm:px-6 lg:px-8 ${darkMode ? 'bg-[#070709] border-[#1F1D18]' : 'bg-[#EFE9DE] border-[#DFD7C8]'}`}>
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-center md:text-left">
            <p className="font-serif-luxury text-xl font-bold tracking-wider uppercase">
              {siteConfig.studioName}
            </p>
            <p className={`text-xs mt-1 ${textMuted}`}>
              Prop. {siteConfig.ownerName} • {siteConfig.address} • Mob: {siteConfig.phones.join(', ')}
            </p>
          </div>

          <div className="flex items-center gap-6 text-xs">
            <span className={textMuted}>© {new Date().getFullYear()} All Rights Reserved</span>
            {/* Secret Owner Admin Trigger */}
            <button
              onClick={() => {
                if (isAdminAuthenticated) {
                  setActiveView('admin');
                } else {
                  setAdminLoginModalOpen(true);
                }
              }}
              className={`inline-flex items-center gap-1.5 opacity-60 hover:opacity-100 transition-opacity ${goldText}`}
              title="Studio Owner Admin Panel"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Admin</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}