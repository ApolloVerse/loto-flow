
import React from 'react';

interface PricingCardProps {
  tier: string;
  price: string;
  priceInterval?: string;
  description: string;
  features: string[];
  onUpgrade?: () => void;
  isCurrent?: boolean;
  isFeatured?: boolean;
}

const CheckIcon = () => (
  <svg className="w-5 h-5 text-green-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
  </svg>
);

const PricingCard: React.FC<PricingCardProps> = ({
  tier,
  price,
  priceInterval,
  description,
  features,
  onUpgrade,
  isCurrent = false,
  isFeatured = false,
}) => {
  const cardClasses = `border rounded-xl p-8 flex flex-col h-full ${
    isFeatured ? 'bg-gray-800 border-indigo-500 shadow-2xl shadow-indigo-500/20' : 'bg-gray-800/50 border-gray-700'
  }`;

  return (
    <div className={cardClasses}>
      <h3 className="text-2xl font-bold text-white">{tier}</h3>
      <p className="mt-2 text-gray-400">{description}</p>
      <div className="mt-6">
        <span className="text-4xl font-extrabold text-white">{price}</span>
        {priceInterval && <span className="text-lg font-medium text-gray-400">{priceInterval}</span>}
      </div>
      <ul className="mt-8 space-y-4 flex-grow">
        {features.map((feature, index) => (
          <li key={index} className="flex items-start">
            <CheckIcon />
            <span className="ml-3 text-gray-300">{feature}</span>
          </li>
        ))}
      </ul>
      <div className="mt-8">
        {isCurrent ? (
           <button disabled className="w-full bg-gray-700 text-gray-400 font-semibold py-3 px-6 rounded-lg cursor-not-allowed">
             Seu Plano Atual
           </button>
        ) : onUpgrade ? (
          <button onClick={onUpgrade} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-6 rounded-lg transition-transform transform hover:scale-105 duration-300">
             Fazer Upgrade
          </button>
        ) : null}
      </div>
    </div>
  );
};

export default PricingCard;
