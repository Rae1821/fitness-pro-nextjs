"use client";

import { useSession } from "next-auth/react";

const Greeting = () => {
  const { data: session } = useSession();
  const firstName = session?.user?.name?.split(" ")[0];
  const hour = new Date().getHours();
  const part = hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening";

  return (
    <h1 className='text-2xl font-bold text-slate-100'>
      Good {part}
      {firstName ? `, ${firstName}` : ""} 👋
    </h1>
  );
};

export default Greeting;
