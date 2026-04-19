"use client";

export default function ResumePreview() {
  return (
    <div className="h-full w-full bg-white text-black p-8 rounded-xl shadow-lg border border-border/50 scale-[0.85] origin-top font-serif">
      <header className="border-b-2 border-black pb-4 mb-4 text-center">
        <h1 className="text-3xl font-bold uppercase tracking-widest">John Doe</h1>
        <p className="text-sm mt-2 text-gray-600">john.doe@email.com | (555) 123-4567 | linkedin.com/in/johndoe</p>
      </header>
      
      <section className="mb-6">
        <h2 className="text-lg font-bold uppercase mb-2">Professional Summary</h2>
        <p className="text-sm text-gray-800 leading-relaxed">
          Results-oriented Software Engineer with 5+ years of experience in building scalable web applications. Proven track record in optimizing performance and leading cross-functional teams.
        </p>
      </section>

      <section className="mb-6">
        <h2 className="text-lg font-bold uppercase mb-2">Experience</h2>
        <div className="mb-4">
          <div className="flex justify-between font-bold">
            <span className="text-sm">Senior Frontend Developer</span>
            <span className="text-sm">2021 - Present</span>
          </div>
          <div className="text-sm italic mb-2">TechCorp Inc.</div>
          <ul className="list-disc pl-5 text-sm text-gray-800 space-y-1">
            <li>Spearheaded the migration of legacy monolithic architecture to React micro-frontends.</li>
            <li>Improved application load time by 40% utilizing advanced caching strategies.</li>
          </ul>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold uppercase mb-2">Skills</h2>
        <p className="text-sm text-gray-800">
          <span className="font-semibold">Languages:</span> JavaScript, TypeScript, Python<br/>
          <span className="font-semibold">Frameworks:</span> React, Next.js, Node.js, Tailwind CSS<br/>
          <span className="font-semibold">Tools:</span> Git, Docker, AWS
        </p>
      </section>
    </div>
  );
}