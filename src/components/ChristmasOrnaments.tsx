import { Bell, Star, Sparkles, Gift, TreePine, Snowflake, CandyCane } from "lucide-react";

export default function ChristmasOrnaments() {
  return (
    <div className="christmas-ornaments" aria-hidden="true">
      <Bell className="w-5 h-5 text-red-600" />
      <Star className="w-5 h-5 text-green-700" />
      <Sparkles className="w-5 h-5 text-red-500" />
      <Gift className="w-5 h-5 text-green-700" />
      <TreePine className="w-5 h-5 text-green-700" />
      <Snowflake className="w-5 h-5 text-red-500" />
      <CandyCane className="w-5 h-5 text-red-600" />
      <Bell className="w-4 h-4 text-green-600" />
      <Star className="w-4 h-4 text-red-500" />
      <Sparkles className="w-4 h-4 text-green-600" />
    </div>
  );
}
