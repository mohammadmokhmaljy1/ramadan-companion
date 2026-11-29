export default function AuthSplashScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#081d17]">
      <div
        className="h-10 w-10 animate-spin rounded-full border-4 border-white/20 border-t-white"
        role="status"
        aria-label="Loading"
      />
    </div>
  );
}
