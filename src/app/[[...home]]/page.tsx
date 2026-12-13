import Image from "next/image";
import Link from "next/link";

export default function Home() {
  const MapPinIcon = (props: any) => (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"
      />
    </svg>
  );
  
  const PhoneIcon = (props: any) => (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z"
      />
    </svg>
  );
  
  const EnvelopeIcon = (props: any) => (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75"
      />
    </svg>
  );

  return (
    <div className="min-h-screen bg-white">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-32 h-32 rounded-full bg-[#f2afa4] opacity-20 blur-xl animate-pulse"></div>
        <div className="absolute bottom-40 right-20 w-40 h-40 rounded-full bg-[#afbad4] opacity-15 blur-xl animate-pulse"></div>
        <div className="absolute top-1/3 right-1/4 w-24 h-24 rounded-full bg-[#fc996e] opacity-15 blur-xl animate-pulse"></div>
      </div>

      {/* Navigation */}
      <nav className="relative px-6 py-6 z-10">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <Link href="/" className="flex items-center">
            <Image
              src="/logo.png"
              alt="Logo TechSupport+"
              width={160}
              height={40}
              className="h-10 w-auto hover:scale-105 transition-transform"
            />
          </Link>
          <div className="hidden md:flex items-center space-x-8">
            <Link href="/" className="text-[#1c3464] hover:text-[#fc996e] transition-colors font-medium">
              Accueil
            </Link>
            <Link href="/about" className="text-[#1c3464] hover:text-[#fc996e] transition-colors font-medium">
              À propos
            </Link>
            <Link href="#contact" className="text-[#1c3464] hover:text-[#fc996e] transition-colors font-medium">
              Contact
            </Link>
            <Link
              href="/sign-in"
              className="px-6 py-2 text-white bg-[#5b9d6d] rounded-full hover:bg-[#2a6054] transition-colors font-medium hover:shadow-lg"
            >
              Connexion
            </Link>
          </div>
        </div>
      </nav>

     {/* Hero Section */}
<div className="relative max-w-6xl mx-auto px-6 py-24 z-10">
  <div className="flex flex-col md:flex-row items-center gap-12">
    {/* Text Content - Left Side */}
    <div className="md:w-1/2 text-center md:text-left">
      <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-[#1c3464] mb-6">
        Système de Support
        <br />
        <span className="text-[#fc996e]">Équipement Simplifié</span>
      </h1>
      <p className="text-lg md:text-xl text-[#57709d] mb-8 leading-relaxed">
        Plateforme de signalement et résolution des problèmes techniques conçue pour les environnements modernes. Simplifiez votre processus de maintenance.
      </p>
      <div className="flex justify-center md:justify-start space-x-4">
        <Link
          href="/sign-in"
          className="px-6 py-3 md:px-8 md:py-4 bg-gradient-to-r from-[#fc996e] to-[#ee7c54] text-white rounded-full hover:shadow-xl transition-all text-base md:text-lg font-medium shadow-lg hover:scale-105"
        >
          Commencer
        </Link>
      </div>
    </div>

    {/* Image - Right Side */}
    <div className="md:w-1/2 flex justify-center">
      <div className="w-full max-w-md h-64 md:h-80 lg:h-96 relative">
        <Image
          src="/homePage.jpg"
          alt="Illustration de support technique"
          fill
          className="object-contain hover:scale-105 transition-transform"
          priority
        />
      </div>
    </div>
  </div>
</div>
      {/* Value Proposition Section */}
      <div className="relative bg-gradient-to-b from-[#afbad4]/10 to-white py-24 z-10">
        <div className="max-w-4xl mx-auto px-6 grid md:grid-cols-2 gap-12">
          <div className="space-y-6">
            <h3 className="text-3xl font-bold text-[#1c3464]">
              Pourquoi choisir notre plateforme ?
            </h3>
            <p className="text-[#57709d] leading-relaxed">
              Notre système intuitif simplifie la maintenance des équipements avec des flux automatisés. 
              Réduisez les temps d'arrêt et améliorez la productivité avec un suivi en temps réel.
            </p>
          </div>
          <div className="space-y-6">
            <div className="flex items-start space-x-4 p-6 bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 bg-[#5b9d6d]/10 rounded-full flex items-center justify-center">
                <span className="text-[#5b9d6d] text-xl">✓</span>
              </div>
              <div>
                <h4 className="text-lg font-semibold text-[#1c3464]">Signalement instantané</h4>
                <p className="text-[#57709d]">Signalez les problèmes en quelques secondes</p>
              </div>
            </div>
            <div className="flex items-start space-x-4 p-6 bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 bg-[#2a6054]/10 rounded-full flex items-center justify-center">
                <span className="text-[#2a6054] text-xl">⏱</span>
              </div>
              <div>
                <h4 className="text-lg font-semibold text-[#1c3464]">Réponse rapide</h4>
                <p className="text-[#57709d]">Priorisation et routage automatisés</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="relative py-24 z-10">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-4xl font-bold text-[#1c3464] text-center mb-16">
            Fonctionnalités clés
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow text-center">
              <div className="w-20 h-20 mx-auto mb-6 bg-[#f2afa4]/20 rounded-full flex items-center justify-center">
                <span className="text-3xl text-[#95483b]">📊</span>
              </div>
              <h3 className="text-xl font-bold text-[#1c3464] mb-4">Tableau de bord intuitif</h3>
              <p className="text-[#57709d]">Visualisez l'état de tous vos équipements en un coup d'œil</p>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow text-center">
              <div className="w-20 h-20 mx-auto mb-6 bg-[#afbad4]/20 rounded-full flex items-center justify-center">
                <span className="text-3xl text-[#1c3464]">🔔</span>
              </div>
              <h3 className="text-xl font-bold text-[#1c3464] mb-4">Notifications en temps réel</h3>
              <p className="text-[#57709d]">Recevez des alertes instantanées sur les problèmes critiques</p>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow text-center">
              <div className="w-20 h-20 mx-auto mb-6 bg-[#5b9d6d]/20 rounded-full flex items-center justify-center">
                <span className="text-3xl text-[#2a6054]">📱</span>
              </div>
              <h3 className="text-xl font-bold text-[#1c3464] mb-4">Accès mobile</h3>
              <p className="text-[#57709d]">Gérez les problèmes depuis n'importe où, sur n'importe quel appareil</p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="relative border-t border-[#afbad4] bg-white z-10" id="contact">
        <div className="max-w-6xl mx-auto px-6 py-12">
          <div className="grid md:grid-cols-2 gap-8 mb-8">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-[#1c3464] mb-4">Coordonnées</h3>
              
              <div className="flex items-start gap-4">
                <MapPinIcon className="w-5 h-5 text-[#fc996e] mt-1" />
                <div>
                  <p className="text-[#57709d]">Campus Universitaire Mohamed Yaalaoui</p>
                  <p className="text-[#57709d]">Avenue de l´Union du Maghreb Arabe 8189</p>
                  <p className="text-[#57709d]">Jendouba Nord</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <PhoneIcon className="w-5 h-5 text-[#fc996e]" />
                <div className="space-y-1">
                  <a href="tel:21678611300" className="text-[#57709d] hover:text-[#fc996e]">
                    (216) 78 611 300
                  </a>
                  <a href="tel:21678611299" className="text-[#57709d] hover:text-[#fc996e]">
                    (216) 78 611 299
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <EnvelopeIcon className="w-5 h-5 text-[#fc996e]" />
                <a href="mailto:contact@uj.rnu.tn" className="text-[#57709d] hover:text-[#fc996e]">
                  contact@uj.rnu.tn
                </a>
              </div>
            </div>
          </div>

          <div className="border-t border-[#afbad4] pt-8 flex flex-col md:flex-row justify-between items-center text-sm">
            <div className="mb-4 md:mb-0 text-[#57709d]">
              © {new Date().getFullYear()} TechSupport+. Tous droits réservés.
            </div>
            <div className="flex space-x-6">
              <Link href="/privacy" className="text-[#57709d] hover:text-[#fc996e]">
                Confidentialité
              </Link>
              <Link href="/terms" className="text-[#57709d] hover:text-[#fc996e]">
                Conditions
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}