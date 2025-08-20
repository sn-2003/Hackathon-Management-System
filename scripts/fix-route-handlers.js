const fs = require('fs').promises;
const path = require('path');

// List of route files that need to be updated
const ROUTE_FILES = [
  'app/api/organizer/hackathons/[id]/submissions/route.ts',
  'app/api/organizer/hackathons/[id]/participants/route.ts',
  'app/api/organizer/hackathons/[id]/judges/route.ts',
  'app/api/organizer/hackathons/[id]/export-report/route.ts',
  'app/api/organizer/hackathons/[id]/export/route.ts',
  'app/api/organizer/hackathons/[id]/blocked-participants/route.ts',
  'app/api/organizer/hackathons/[id]/announcements/route.ts',
  'app/api/organizer/hackathons/[id]/analytics/route.ts',
  'app/api/judge/hackathons/[id]/submissions/route.ts',
  'app/api/hackathons/[id]/route.ts',
  'app/api/hackathons/[id]/results/route.ts',
  'app/api/hackathons/[id]/registration/route.ts',
  'app/api/hackathons/[id]/register/route.ts',
  'app/api/chat/teams/[id]/messages/route.ts'
];

async function updateRouteHandler(filePath) {
  try {
    const fullPath = path.join(process.cwd(), filePath);
    let content = await fs.readFile(fullPath, 'utf8');
    
    // Update the function signature to use { params } pattern
    content = content.replace(
      /export\s+async\s+function\s+(GET|POST|PUT|DELETE|PATCH)\s*\(\s*request\s*:\s*NextRequest\s*,\s*params\s*:\s*\{\s*id\s*:\s*string\s*\}\s*\)/g,
      'export async function $1(\n  request: NextRequest,\n  { params }: { params: { id: string } }\n)'
    );

    await fs.writeFile(fullPath, content, 'utf8');
    console.log(`✅ Updated ${filePath}`);
  } catch (error) {
    console.error(`❌ Error updating ${filePath}:`, error.message);
  }
}

async function main() {
  console.log('🚀 Updating route handlers...');
  for (const file of ROUTE_FILES) {
    await updateRouteHandler(file);
  }
  console.log('✨ All route handlers updated!');
}

main().catch(console.error);
