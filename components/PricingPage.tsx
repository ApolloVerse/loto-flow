
import React from 'react';
import PricingCard from './PricingCard';

interface PricingPageProps {
  onUpgrade: () => void;
  isPro: boolean;
}

const PricingPage: React.FC<PricingPageProps> = ({ onUpgrade, isPro }) => {
  return (
    <div className="animate-fade-in max-w-4xl mx-auto">
      <h1 className="text-3xl md:text-4xl font-extrabold text-center mb-2 bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-indigo-500">
        Escolha o Plano Ideal para Você
      </h1>
      <p className="text-center text-gray-400 mb-12">Desbloqueie o poder da IA para aumentar suas chances.</p>
      
      <div className="grid md:grid-cols-2 gap-8">
        <PricingCard 
          tier="Grátis"
          price="R$0"
          description="O essencial para começar a acompanhar."
          features={[
            "Resultados em tempo real",
            "Login e salvamento de jogos",
            "Suporte da comunidade"
          ]}
          isCurrent={!isPro}
        />
        <PricingCard 
          tier="Pro"
          price="R$9,90"
          priceInterval="/mês"
          description="Para o jogador que busca uma vantagem estratégica."
          features={[
            "Tudo do plano Grátis",
            "Gerador de jogos com IA",
            "Análise estatística completa",
            "Sugestões personalizadas",
            "Salvar jogos ilimitados",
            "Suporte prioritário"
          ]}
          onUpgrade={onUpgrade}
          isCurrent={isPro}
          isFeatured={true}
        />
      </div>
    </div>
  );
};

export default PricingPage;
