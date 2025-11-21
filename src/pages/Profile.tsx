import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { auth, db } from "@/firebase";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { updateProfile } from "firebase/auth";
import { Mail, LogOut, ShieldCheck, Image as ImageIcon, User as UserIcon } from "lucide-react";
import { motion } from "motion/react";
 

type UserProfileDoc = {
  displayName?: string;
  photoURL?: string;
  email?: string | null;
  location?: { lat: number; lon: number; city?: string } | null;
};

export default function ProfilePage() {
  const { user, signOutUser } = useAuth();
  const navigate = useNavigate();

  const [loadingProfile, setLoadingProfile] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);

  // Editable fields
  const [displayName, setDisplayName] = useState<string>("");
  const [photoURL, setPhotoURL] = useState<string>("");
  const [localPhotoPreview, setLocalPhotoPreview] = useState<string>("");

  const provider = useMemo(() => {
    if (!user) return "Unknown";
    return user.providerData[0]?.providerId?.replace(".com", "").replace("password", "Email/Password") ?? "Unknown";
  }, [user]);

  // Load/Create user profile doc
  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    let isMounted = true;
    (async () => {
      setLoadingProfile(true);
      try {
        // Reload auth user to get fresh profile data
        await auth.currentUser?.reload();
        
        const ref = doc(db, "users", user.uid);
        let snap = await getDoc(ref);
        
        // Retry once for newly created accounts
        if (!snap.exists()) {
          await new Promise(resolve => setTimeout(resolve, 500));
          snap = await getDoc(ref);
        }
        
        if (snap.exists()) {
          const data = snap.data() as UserProfileDoc;
          if (!isMounted) return;
          setDisplayName(data.displayName ?? user.displayName ?? "");
          // Load localStorage photo first if present, else Firestore/Auth
          const lsKey = `profile_photo_${user.uid}`;
          const ls = typeof window !== "undefined" ? localStorage.getItem(lsKey) : null;
          const resolvedPhoto = ls || data.photoURL || user.photoURL || "";
          setPhotoURL(resolvedPhoto);
          setLocalPhotoPreview(ls || "");
        } else {
          // Get fresh auth data
          const currentUser = auth.currentUser;
          const initial: UserProfileDoc = {
            displayName: currentUser?.displayName ?? "",
            photoURL: currentUser?.photoURL ?? "",
            email: currentUser?.email ?? null,
            location: null,
          };
          await setDoc(ref, initial);
          if (!isMounted) return;
          setDisplayName(initial.displayName ?? "");
          setPhotoURL(initial.photoURL ?? "");
          setLocalPhotoPreview("");
        }
      } catch (e: any) {
        toast.error(e?.message ?? "Failed to load profile");
      } finally {
        if (isMounted) setLoadingProfile(false);
      }
    })();
    return () => { isMounted = false; };
  }, [user, navigate]);

  if (!user) return null;

  const userInitial = user.displayName?.charAt(0)?.toUpperCase() || user.email?.charAt(0)?.toUpperCase() || "U";

  const saveProfile = async () => {
    if (!user) return;
    setSaving(true);
    try {
      // Update Firebase Auth profile
      await updateProfile(user, { displayName: displayName || null, photoURL: photoURL || null });
      // Update Firestore user document
      const ref = doc(db, "users", user.uid);
      const nextDoc: Partial<UserProfileDoc> = {
        displayName,
        photoURL,
      };
      await updateDoc(ref, nextDoc as any);
      toast.success("Profile updated");
    } catch (e: any) {
      toast.error(e?.message ?? "Update failed");
    } finally {
      setSaving(false);
    }
  };

  const handleLocalPhoto = async (file: File | null) => {
    if (!user || !file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setLocalPhotoPreview(dataUrl);
      setPhotoURL(dataUrl);
      try {
        localStorage.setItem(`profile_photo_${user.uid}`, dataUrl);
      } catch {}
      toast.success("Photo updated locally");
    };
    reader.readAsDataURL(file);
  };

  const handleLogout = async () => {
    await signOutUser();
    toast.success("Signed out successfully");
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 py-12 px-4">
      <div className="container mx-auto max-w-4xl">
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 0.4 }}
        >
          <Card className="shadow-2xl border-0">
            <CardHeader className="border-b bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-700">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                    Profile Settings
                  </CardTitle>
                  <CardDescription className="text-base mt-2">
                    Manage your account information and preferences
                  </CardDescription>
                </div>
                {photoURL ? (
                  <img 
                    src={photoURL} 
                    alt={displayName || user.email || "User"} 
                    className="h-20 w-20 rounded-full object-cover border-4 border-white dark:border-slate-600 shadow-lg" 
                  />
                ) : (
                  <div className="h-20 w-20 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center text-2xl font-bold shadow-lg border-4 border-white dark:border-slate-600">
                    {userInitial}
                  </div>
                )}
              </div>
            </CardHeader>

            <CardContent className="p-8 space-y-8">
              {/* Account Information Section */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-blue-600" />
                  Account Information
                </h3>
                <div className="grid gap-4 p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Mail className="h-5 w-5 text-slate-500" />
                      <div>
                        <p className="text-sm text-slate-500 dark:text-slate-400">Email Address</p>
                        <p className="font-medium text-slate-900 dark:text-slate-100">{user.email}</p>
                      </div>
                    </div>
                    {user.emailVerified ? (
                      <span className="rounded-full bg-emerald-100 dark:bg-emerald-900 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                        Verified
                      </span>
                    ) : (
                      <span className="rounded-full bg-amber-100 dark:bg-amber-900 px-3 py-1 text-xs font-medium text-amber-700 dark:text-amber-300">
                        Not Verified
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <ShieldCheck className="h-5 w-5 text-slate-500" />
                    <div>
                      <p className="text-sm text-slate-500 dark:text-slate-400">Sign-in Provider</p>
                      <p className="font-medium text-slate-900 dark:text-slate-100">{provider}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Profile Details Section */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2">
                  <UserIcon className="h-5 w-5 text-blue-600" />
                  Profile Details
                </h3>
                <div className="grid gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      Display Name
                    </label>
                    <input
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-600 px-4 py-3 bg-white dark:bg-slate-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Enter your name"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
                      <ImageIcon className="h-4 w-4" />
                      Profile Photo
                    </label>
                    <div className="space-y-3">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleLocalPhoto(e.target.files?.[0] ?? null)}
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-600 px-4 py-3 bg-white dark:bg-slate-700 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 dark:file:bg-slate-600 dark:file:text-slate-200"
                      />
                      <input
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-600 px-4 py-3 bg-white dark:bg-slate-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        value={photoURL}
                        onChange={(e) => setPhotoURL(e.target.value)}
                        placeholder="Or enter photo URL"
                      />
                      {localPhotoPreview && (
                        <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                          <img src={localPhotoPreview} alt="preview" className="h-16 w-16 rounded-full object-cover border-2 border-slate-200 dark:border-slate-600" />
                          <span className="text-sm text-slate-600 dark:text-slate-400">Preview</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions Section */}
              <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t">
                <motion.div whileTap={{ scale: 0.98 }} className="flex-1">
                  <Button 
                    disabled={saving || loadingProfile} 
                    onClick={saveProfile}
                    className="w-full h-12 text-base font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                  >
                    {saving ? "Saving..." : "Save Changes"}
                  </Button>
                </motion.div>
                <motion.div whileTap={{ scale: 0.98 }}>
                  <Button 
                    variant="outline" 
                    onClick={handleLogout}
                    className="w-full sm:w-auto h-12 px-8 text-base font-semibold border-2"
                  >
                    <LogOut className="mr-2 h-5 w-5" /> Sign Out
                  </Button>
                </motion.div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
