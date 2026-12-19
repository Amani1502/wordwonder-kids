// Hand-written kid words: word|syllables|emoji|meaning|example|Hindi|Wikipedia photo title
// To add a word, add one line under a topic.
const TOPICS = {
"Animals": `
cat|cat|🐱|A small furry pet that says meow.|The cat naps on the mat.|बिल्ली|Cat
dog|dog|🐶|A friendly pet that barks and wags its tail.|My dog loves to run.|कुत्ता|Dog
elephant|el-e-phant|🐘|A very big animal with a long trunk.|The elephant sprays water.|हाथी|Elephant
lion|li-on|🦁|A big wild cat that roars.|The lion has a fluffy mane.|शेर|Lion
tiger|ti-ger|🐯|A big wild cat with stripes.|The tiger walks in the forest.|बाघ|Tiger
monkey|mon-key|🐵|A playful animal that climbs trees.|The monkey eats a banana.|बंदर|Monkey
rabbit|rab-bit|🐰|A small animal with long ears that hops.|The rabbit eats a carrot.|खरगोश|Rabbit
fish|fish|🐟|An animal that lives and swims in water.|A fish swims in the pond.|मछली|Fish
bird|bird|🐦|An animal with wings and feathers.|A bird sings in the morning.|चिड़िया|Bird
butterfly|but-ter-fly|🦋|An insect with big, colourful wings.|A butterfly sits on a flower.|तितली|Butterfly
cow|cow|🐮|A farm animal that gives milk.|The cow says moo.|गाय|Cattle
peacock|pea-cock|🦚|A bird with a long, shiny tail.|The peacock dances in the rain.|मोर|Peafowl`,
"Food": `
apple|ap-ple|🍎|A round, crunchy fruit.|I eat an apple every day.|सेब|Apple
banana|ba-na-na|🍌|A long, yellow, sweet fruit.|Peel the banana first.|केला|Banana
mango|man-go|🥭|A sweet, juicy summer fruit.|Mango is my favourite.|आम|Mango
milk|milk|🥛|A white drink that helps us grow.|Drink your milk.|दूध|Milk
bread|bread|🍞|A soft food baked from flour.|We made toast from bread.|ब्रेड|Bread
rice|rice|🍚|Small grains that we cook and eat.|We eat rice with dal.|चावल|Rice
carrot|car-rot|🥕|A crunchy orange vegetable.|The carrot is sweet.|गाजर|Carrot
water|wa-ter|💧|The clear drink that all living things need.|Please drink water.|पानी|Water`,
"Nature": `
sun|sun|☀️|The bright star that gives us light and warmth.|The sun rises in the east.|सूरज|Sun
moon|moon|🌙|The big round object we see in the night sky.|The moon is full tonight.|चाँद|Moon
star|star|⭐|A tiny shining light in the night sky.|I can see a bright star.|तारा|Star
rain|rain|🌧️|Drops of water that fall from clouds.|We jumped in the rain.|बारिश|Rain
rainbow|rain-bow|🌈|A curve of many colours in the sky.|A rainbow came after the rain.|इंद्रधनुष|Rainbow
tree|tree|🌳|A tall plant with a trunk and leaves.|The bird lives in the tree.|पेड़|Tree
flower|flow-er|🌸|The pretty, colourful part of a plant.|This flower smells nice.|फूल|Flower
river|riv-er|🏞️|A long stream of water that flows.|The river goes to the sea.|नदी|River
mountain|moun-tain|⛰️|A very high piece of land.|Snow covers the mountain.|पहाड़|Mountain
cloud|cloud|☁️|A soft-looking puff in the sky made of water drops.|That cloud looks like a sheep.|बादल|Cloud`,
"Feelings and describing": `
beautiful|beau-ti-ful|🌺|Very pretty and nice to look at.|What a beautiful garden!|सुंदर|
happy|hap-py|😊|Feeling glad and cheerful.|I am happy to see you.|खुश|
sad|sad|😢|Feeling unhappy.|He was sad, so I hugged him.|उदास|
brave|brave|🦸|Not giving up, even when you feel scared.|The brave girl tried again.|बहादुर|
kind|kind|🤗|Caring and helpful to others.|Be kind to everyone.|दयालु|
big|big|🐳|Large in size.|That is a big box.|बड़ा|
small|small|🐜|Little in size.|An ant is small.|छोटा|
fast|fast|🚀|Moving very quickly.|The rocket is fast.|तेज़|
slow|slow|🐢|Taking a long time to move.|The turtle is slow.|धीमा|
friend|friend|🤝|Someone you like and have fun with.|You are my best friend.|दोस्त|`,
"Home and school": `
book|book|📚|Pages with words or pictures to read.|I read a book at night.|किताब|Book
pencil|pen-cil|✏️|A tool for writing and drawing.|Sharpen your pencil.|पेंसिल|Pencil
school|school|🏫|A place where children learn.|We go to school by bus.|विद्यालय|School
house|house|🏠|A building where people live.|Our house has a blue door.|घर|House
chair|chair|🪑|A seat for one person.|Sit on the chair.|कुर्सी|Chair
ball|ball|⚽|A round thing we throw or kick.|Kick the ball to me.|गेंद|Ball
kite|kite|🪁|A light toy that flies in the wind.|We fly a kite on the roof.|पतंग|Kite
car|car|🚗|A vehicle with four wheels.|The red car stops.|गाड़ी|Car
train|train|🚆|Coaches pulled along a railway track.|The train says choo choo.|रेलगाड़ी|Train
clock|clock|⏰|It shows us the time.|The clock says seven.|घड़ी|Clock`
};

const WORDS = {};
for (const [topic, block] of Object.entries(TOPICS))
  for (const line of block.trim().split('\n')) {
    const [word, syll, emoji, meaning, example, hindi, photo] = line.split('|');
    WORDS[word] = {word, syll, emoji, meaning, example, hindi, photo, topic};
  }

// [US, Indian English]
const SPELLINGS = [['color','colour'],['favorite','favourite'],['neighbor','neighbour'],['center','centre'],['theater','theatre'],['gray','grey'],['mom','mum'],['pajamas','pyjamas']];
const SAYINGS = [['cookie','biscuit'],['candy','toffee'],['vacation','holidays'],['elevator','lift'],['flashlight','torch'],['apartment','flat'],['trash can','dustbin'],['soccer','football'],['sneakers','sports shoes'],['eraser','rubber']];
// friendly slang only: [phrase, voice, what it means]
const SLANG = [
 ['Awesome!','en-US','Really great!'],['High five!','en-US','Slap hands to celebrate.'],['My bad!','en-US','Oops, my mistake.'],['You bet!','en-US','Yes, of course!'],
 ['Superb!','en-IN','Really great!'],['Arre wah!','en-IN','Wow, well done!'],['Chalo!','en-IN','Come on, let’s go!'],['Shabash!','en-IN','Good job!']];

// Words that are never looked up or listed. A basic filter, not a perfect one.
const BLOCKED = /\b(sex\w*|porn\w*|nud\w*|naked|penis|vagina|breast\w*|genital\w*|fuck\w*|shit\w*|bitch\w*|bastard|asshole|slut|whore|rape\w*|suicid\w*|kill\w*|murder\w*|blood\w*|gore|drugs?|cocaine|heroin|beer|wine|liquor|vodka|alcohol\w*|cigarette\w*|tobacco|guns?|weapon\w*|bomb\w*|nazi\w*|erotic\w*|intercourse|condom|vulgar|offensive)\b/i;
