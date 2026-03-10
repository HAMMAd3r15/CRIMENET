export async function fetchWikipedia(name: string) {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 8000) // 8s timeout

  try {
    // Step 0: Search for the most relevant page title
    const searchEncoded = encodeURIComponent(name);
    const searchRes = await fetch(
      `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${searchEncoded}&utf8=&format=json&origin=*`,
      { signal: controller.signal }
    );
    const searchData = await searchRes.json();
    const topResult = searchData.query?.search?.[0];
    const correctTitle = topResult ? topResult.title : name;
    
    const encoded = encodeURIComponent(correctTitle.replace(/ /g, '_'));
    
    // Step 1: Try Summary endpoint
    const summaryRes = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encoded}`,
      { 
        signal: controller.signal,
        headers: {
          'Accept': 'application/json',
          'Api-User-Agent': 'CrimeNet/1.0 (educational research tool)',
        },
        next: { revalidate: 3600 } 
      }
    );
    
    if (summaryRes.ok) {
      const data = await summaryRes.json();
      clearTimeout(timeoutId)
      
      let photoUrl = typeof data.thumbnail?.source === 'string' ? data.thumbnail.source : null;
      if (!photoUrl) {
        photoUrl = await getFallbackWikipediaPhoto(correctTitle, controller.signal);
      }
      
      return {
        extract: typeof data.extract === 'string' ? data.extract.slice(0, 5000) : '',
        photoUrl: photoUrl,
        title: typeof data.title === 'string' ? data.title : correctTitle
      };
    } else {
      // If summary fails, try fallback photo and search results
      const fallbackPhoto = await getFallbackWikipediaPhoto(correctTitle, controller.signal);
      clearTimeout(timeoutId)
      return {
        extract: typeof topResult?.snippet === 'string' 
          ? topResult.snippet.replace(/<[^>]*>/g, '').slice(0, 5000) 
          : '',
        photoUrl: fallbackPhoto,
        title: typeof correctTitle === 'string' ? correctTitle : name
      };
    }
  } catch (error) {
    clearTimeout(timeoutId)
    console.error("Wikipedia fetch pipeline failed:", error);
    return null;
  }
}

async function getFallbackWikipediaPhoto(title: string, signal: AbortSignal): Promise<string | null> {
  const encoded = encodeURIComponent(title);
  try {
    // Try pageimages prop
    const res = await fetch(
      `https://en.wikipedia.org/w/api.php?action=query&titles=${encoded}&prop=pageimages&format=json&pithumbsize=800&origin=*`,
      { signal }
    );
    const data = await res.json();
    const pages = data.query?.pages;
    if (pages) {
      const page = pages[Object.keys(pages)[0]];
      if (page?.thumbnail?.source) return page.thumbnail.source;
    }
    
    // Last ditch: Images prop
    const resImg = await fetch(
      `https://en.wikipedia.org/w/api.php?action=query&titles=${encoded}&prop=images&format=json&origin=*`,
      { signal }
    );
    const dataImg = await resImg.json();
    const pagesImg = dataImg.query?.pages;
    if (pagesImg) {
      const page = pagesImg[Object.keys(pagesImg)[0]];
      const images = page?.images;
      if (images && images.length > 0) {
        const validMatch = images.find((i: any) => 
          i.title.match(/\.(jpg|jpeg|png)$/i) && 
          !i.title.match(/icon|map|logo|flag|signature/i)
        );
        if (validMatch) {
          const imgUrlRes = await fetch(
            `https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(validMatch.title)}&prop=imageinfo&iiprop=url&format=json&origin=*`,
            { signal }
          );
          const imgUrlData = await imgUrlRes.json();
          const p = imgUrlData.query?.pages;
          const info = p[Object.keys(p)[0]];
          return info?.imageinfo?.[0]?.url || null;
        }
      }
    }
  } catch (err) {
    // Silent fail for fallback photo
  }
  return null;
}
