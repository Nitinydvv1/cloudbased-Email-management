import { Construction } from 'lucide-react';

export default function ComingSoon({ title }: { title: string }) {
  return (
    <div className="flex flex-col items-center justify-center h-[60vh] text-center">
      <div className="w-16 h-16 bg-accent/10 rounded-2xl flex items-center justify-center mb-6">
        <Construction className="w-8 h-8 text-accent" />
      </div>
      <h1 className="text-2xl font-bold mb-2">{title}</h1>
      <p className="text-text-secondary max-w-md">
        We're currently building this feature to provide you with deeper insights and better management tools. Stay tuned!
      </p>
    </div>
  );
}
