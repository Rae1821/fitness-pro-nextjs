import Image from "next/image";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import SignInButton from "@/components/SignInButton";

const POINTS = [
  ["Log in seconds", "Tap a set done and it fills in from last time."],
  ["Rest timer built in", "Starts on its own between sets."],
  ["See it add up", "Streaks, personal records and your weeks at a glance."],
];

const Home = async () => {
  const session = await getServerSession(authOptions);
  if (session?.user) redirect("/dashboard");

  return (
    <main className='relative flex min-h-dvh flex-col justify-end overflow-hidden bg-[#0d0d12] text-white'>
      <Image
        src='/assets/images/bg-4.jpg'
        alt=''
        fill
        priority
        sizes='100vw'
        className='object-cover opacity-60'
      />
      <div
        aria-hidden
        className='absolute inset-0 bg-gradient-to-t from-[#0d0d12] via-[#0d0d12]/85 to-[#0d0d12]/20'
      />

      <div className='pb-safe relative mx-auto w-full max-w-md px-6 pt-24'>
        <Image
          src='/assets/images/logo.svg'
          alt=''
          width={56}
          height={56}
          priority
        />
        <h1 className='mt-6 font-display text-5xl font-bold leading-[1.05] tracking-tight'>
          Your workouts,
          <br />
          <span className='text-[#FF7A50]'>logged in seconds.</span>
        </h1>
        <ul className='mt-8 space-y-4'>
          {POINTS.map(([title, body]) => (
            <li key={title} className='flex gap-3'>
              <span
                aria-hidden
                className='mt-2 size-2 shrink-0 rounded-full bg-[#FF7A50]'
              />
              <span>
                <span className='block font-semibold'>{title}</span>
                <span className='block text-sm text-white/75'>{body}</span>
              </span>
            </li>
          ))}
        </ul>
        <div className='mb-6 mt-10'>
          <SignInButton />
        </div>
      </div>
    </main>
  );
};

export default Home;
