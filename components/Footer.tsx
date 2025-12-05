
import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-gray-900 border-t border-gray-800">
      <div className="container mx-auto px-4 py-6 text-center text-gray-500 text-sm">
        <p>&copy; {new Date().getFullYear()} Lotto Flow Pulse. Todos os direitos reservados.</p>
        <p className="mt-1">Este é um projeto de demonstração. Jogue com responsabilidade.</p>
      </div>
    </footer>
  );
};

export default Footer;
