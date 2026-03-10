export async function fetchWikipedia(name: string) {
  try {
    // Step 0: Search for the most relevant page title
    const searchEncoded = encodeURIComponent(name);
    const searchRes = await fetch(
      `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${searchEncoded}&utf8=&format=json&origin=*`
    );
    const searchData = await searchRes.json();
    const topResult = searchData.query?.search?.[0];
    const correctTitle = topResult ? topResult.title : name;
    
    const encoded = encodeURIComponent(correctTitle.replace(/ /g, '_'));
    
    // Step 1: Try Summary endpoint
    const summaryRes = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encoded}`,
      { next: { revalidate: 3600 } }
    );
    
    if (summaryRes.ok) {
      const data = await summaryRes.json();
      console.log('Wikipedia Summary response:', data);
      
      let photoUrl = data.thumbnail?.source || null;
      if (!photoUrl) {
        photoUrl = await getFallbackWikipediaPhoto(correctTitle);
      }
      
      return {
        extract: data.extract || '',
        photoUrl: photoUrl,
        title: data.title || correctTitle
      };
    } else {
      // If summary fails, try fallback photo and search results
      const fallbackPhoto = await getFallbackWikipediaPhoto(correctTitle);
      return {
        extract: topResult?.snippet?.replace(/<[^>]*>/g, '') || '',
        photoUrl: fallbackPhoto,
        title: correctTitle
      };
    }
  } catch (error) {
    console.error("Wikipedia fetch pipeline failed:", error);
    return null;
  }
}

async function getFallbackWikipediaPhoto(title: string): Promise<string | null> {
  const encoded = encodeURIComponent(title);
  try {
    // Try pageimages prop
    const res = await fetch(
      `https://en.wikipedia.org/w/api.php?action=query&titles=${encoded}&prop=pageimages&format=json&pithumbsize=800&origin=*`
    );
    const data = await res.json();
    console.log('Wikipedia Fallback response:', data);
    const pages = data.query?.pages;
    if (pages) {
      const page = pages[Object.keys(pages)[0]];
      if (page?.thumbnail?.source) return page.thumbnail.source;
    }
    
    // Last ditch: Images prop to find ANY image if pageimages failed
    const resImg = await fetch(
      `https://en.wikipedia.org/w/api.php?action=query&titles=${encoded}&prop=images&format=json&origin=*`
    );
    const dataImg = await resImg.json();
    const pagesImg = dataImg.query?.pages;
    if (pagesImg) {
      const page = pagesImg[Object.keys(pagesImg)[0]];
      const images = page?.images;
      if (images && images.length > 0) {
        // Find first likely portrait image (skip icons/SVG)
        const validMatch = images.find((i: any) => 
          i.title.match(/\.(jpg|jpeg|png)$/i) && 
          !i.title.match(/icon|map|logo|flag|signature/i)
        );
        if (validMatch) {
          // Resolve the image URL
          const imgUrlRes = await fetch(
            `https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(validMatch.title)}&prop=imageinfo&iiprop=url&format=json&origin=*`
          );
          const imgUrlData = await imgUrlRes.json();
          const p = imgUrlData.query?.pages;
          const info = p[Object.keys(p)[0]];
          return info?.imageinfo?.[0]?.url || null;
        }
      }
    }
  } catch (err) {
    console.error("Wikipedia Fallback fetch failed:", err);
  }
  return null;
}
