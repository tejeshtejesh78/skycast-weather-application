import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";
import { User } from "lucide-react";
import { Button } from "@/components/ui/button";

const Profile = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  if (!user) {
    return (
      <Button
        variant="ghost"
        size="icon"
        onClick={() => navigate("/login")}
        aria-label="Login"
      >
        <User className="h-5 w-5" />
      </Button>
    );
  }

  const initial = user.displayName?.charAt(0)?.toUpperCase() || user.email?.charAt(0)?.toUpperCase() || "U";
  const avatarUrl = (typeof window !== 'undefined' && user?.uid) ? (localStorage.getItem(`profile_photo_${user.uid}`) || user.photoURL || '') : (user.photoURL || '');

  return (
    <div className="flex items-center gap-2 ">
      {avatarUrl ? (
        <img
          src={avatarUrl}
          alt={user.displayName || user.email || "User"}
          className="h-8 w-8 rounded-full cursor-pointer hover:opacity-80 "
          onClick={() => navigate("/profile")}
        />
      ) : (
        <div
          className="h-8 w-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground cursor-pointer hover:opacity-80"
          onClick={() => navigate("/profile")}
        >
          {initial}
        </div>
      )}
    </div>
  );
};

export default Profile;