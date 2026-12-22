// One real generation from the RNN visualizer's API (POST /api/story with the prompt below,
// temperature 0.3, repetition penalty 1.2), cut off after its fourth sentence. For each token:
// the likeliest next tokens with their probabilities (▁ marks a space), which one was
// picked, and the earlier positions attention weighted most (indices into prompt + tokens).
// Regenerate from the demo if the model changes.

export type RnnToken = {
  text: string;
  options: [string, number][];
  picked: number;
  attention: [number, number][];
};

export const rnnPrompt: string[] = [" Once", " upon", " ", "a", " time", " there", " was"];

export const rnnTokens: RnnToken[] = [
  { text: " ", options: [["▁", 1.0], ["▁an", 0.0], ["▁to", 0.0], ["▁something", 0.0]], picked: 0, attention: [[6, 0.304], [1, 0.249], [5, 0.182], [4, 0.132], [0, 0.076], [3, 0.032]] },
  { text: "a", options: [["a", 1.0], ["e", 0.0], ["ation", 0.0], ["s", 0.0]], picked: 0, attention: [[1, 0.347], [7, 0.29], [0, 0.196], [6, 0.094], [4, 0.032], [3, 0.018]] },
  { text: " little", options: [["▁little", 0.932], ["▁girl", 0.05], ["▁boy", 0.008], ["▁big", 0.007]], picked: 0, attention: [[6, 0.6], [5, 0.159], [7, 0.111], [2, 0.064], [4, 0.024], [0, 0.016]] },
  { text: " girl", options: [["▁girl", 0.976], ["▁boy", 0.024], ["▁bird", 0.0], ["▁bunny", 0.0]], picked: 0, attention: [[6, 0.39], [9, 0.354], [7, 0.105], [5, 0.034], [1, 0.028], [4, 0.026]] },
  { text: " named", options: [["▁named", 0.505], [".", 0.225], ["▁called", 0.208], ["▁and", 0.036]], picked: 0, attention: [[4, 0.326], [9, 0.237], [5, 0.13], [0, 0.1], [3, 0.076], [8, 0.05]] },
  { text: " Daisy", options: [["▁Daisy", 0.412], ["▁Lucy", 0.287], ["▁Lily.", 0.19], ["▁Emily", 0.028]], picked: 0, attention: [[4, 0.411], [11, 0.254], [10, 0.152], [6, 0.149], [5, 0.012], [9, 0.008]] },
  { text: ".", options: [[".", 1.0], ["▁and", 0.0], ["▁with", 0.0], ["▁who", 0.0]], picked: 0, attention: [[5, 0.232], [11, 0.231], [9, 0.116], [12, 0.096], [10, 0.084], [4, 0.056]] },
  { text: " She", options: [["▁She", 0.997], ["▁One", 0.003], ["▁Daisy", 0.0], ["▁Every", 0.0]], picked: 0, attention: [[12, 0.531], [10, 0.219], [6, 0.132], [4, 0.101], [11, 0.006], [13, 0.002]] },
  { text: " was", options: [["▁was", 0.949], ["▁loved", 0.044], ["▁liked", 0.003], ["▁had", 0.003]], picked: 0, attention: [[5, 0.419], [14, 0.226], [6, 0.079], [9, 0.064], [2, 0.052], [8, 0.038]] },
  { text: " very", options: [["▁very", 0.812], ["▁three", 0.18], ["▁only", 0.004], ["▁always", 0.003]], picked: 0, attention: [[15, 0.409], [5, 0.186], [6, 0.129], [9, 0.045], [0, 0.039], [4, 0.033]] },
  { text: " curious", options: [["▁curious", 0.459], ["▁happy.", 0.274], ["▁excited", 0.131], ["▁proud", 0.057]], picked: 0, attention: [[16, 0.52], [6, 0.23], [15, 0.157], [7, 0.027], [0, 0.021], [8, 0.009]] },
  { text: " and", options: [["▁and", 0.999], ["▁of", 0.0], [".", 0.0], ["▁that", 0.0]], picked: 0, attention: [[5, 0.276], [13, 0.141], [0, 0.098], [17, 0.09], [4, 0.072], [16, 0.066]] },
  { text: " loved", options: [["▁loved", 0.927], ["▁liked", 0.038], ["▁wanted", 0.021], ["▁had", 0.01]], picked: 0, attention: [[18, 0.333], [14, 0.201], [5, 0.153], [6, 0.078], [17, 0.067], [15, 0.062]] },
  { text: " to", options: [["▁to", 1.0], ["▁exploring", 0.0], ["▁playing", 0.0], ["▁going", 0.0]], picked: 0, attention: [[19, 0.491], [5, 0.158], [18, 0.065], [6, 0.046], [17, 0.033], [13, 0.032]] },
  { text: " explore", options: [["▁explore", 1.0], ["▁learn", 0.0], ["▁see", 0.0], ["▁know", 0.0]], picked: 0, attention: [[17, 0.435], [20, 0.183], [6, 0.092], [19, 0.092], [9, 0.07], [18, 0.024]] },
  { text: ".", options: [["▁new", 0.567], [".", 0.376], ["▁the", 0.053], ["▁world", 0.004]], picked: 1, attention: [[21, 0.581], [18, 0.146], [11, 0.054], [5, 0.044], [13, 0.03], [19, 0.027]] },
  { text: " One", options: [["▁One", 0.999], ["▁Every", 0.001], ["▁But", 0.0], ["▁She", 0.0]], picked: 0, attention: [[6, 0.29], [19, 0.212], [12, 0.192], [15, 0.091], [10, 0.069], [17, 0.067]] },
  { text: " day,", options: [["▁day,", 0.987], ["▁day", 0.013], ["▁morning", 0.0], ["▁sun", 0.0]], picked: 0, attention: [[23, 0.438], [4, 0.16], [0, 0.153], [2, 0.094], [5, 0.067], [6, 0.028]] },
  { text: " she", options: [["▁she", 0.998], ["▁her", 0.001], ["▁when", 0.001], ["▁Daisy", 0.0]], picked: 0, attention: [[12, 0.605], [14, 0.083], [24, 0.074], [13, 0.039], [6, 0.036], [11, 0.036]] },
  { text: " went", options: [["▁went", 0.813], ["▁found", 0.163], ["▁saw", 0.018], ["▁decided", 0.005]], picked: 0, attention: [[25, 0.247], [4, 0.185], [23, 0.174], [5, 0.116], [9, 0.058], [24, 0.048]] },
  { text: " outside", options: [["▁outside", 0.792], ["▁for", 0.191], ["▁to", 0.016], ["▁out", 0.002]], picked: 0, attention: [[26, 0.391], [23, 0.109], [4, 0.076], [11, 0.076], [21, 0.052], [5, 0.046]] },
  { text: " to", options: [["▁to", 0.967], ["▁in", 0.019], ["▁with", 0.011], ["▁for", 0.002]], picked: 0, attention: [[27, 0.233], [26, 0.14], [4, 0.108], [22, 0.084], [13, 0.066], [11, 0.061]] },
  { text: " play", options: [["▁see", 0.712], ["▁play", 0.17], ["▁find", 0.114], ["▁pick", 0.002]], picked: 1, attention: [[28, 0.534], [21, 0.154], [26, 0.086], [17, 0.041], [10, 0.034], [6, 0.024]] },
  { text: " with", options: [["▁with", 0.578], ["▁in", 0.396], [".", 0.021], ["▁and", 0.003]], picked: 0, attention: [[29, 0.182], [4, 0.171], [27, 0.086], [11, 0.08], [5, 0.059], [0, 0.054]] },
  { text: " her", options: [["▁her", 1.0], ["▁it.", 0.0], ["▁the", 0.0], ["▁his", 0.0]], picked: 0, attention: [[30, 0.388], [12, 0.166], [11, 0.137], [24, 0.059], [14, 0.043], [10, 0.036]] },
  { text: " friends.", options: [["▁friends.", 1.0], ["▁friends", 0.0], ["▁toys", 0.0], ["▁friend", 0.0]], picked: 0, attention: [[31, 0.365], [29, 0.271], [2, 0.103], [11, 0.045], [6, 0.044], [30, 0.036]] },
  { text: " They", options: [["▁They", 0.907], ["▁But", 0.053], ["▁The", 0.019], ["▁Suddenly,", 0.014]], picked: 0, attention: [[29, 0.256], [6, 0.247], [26, 0.13], [12, 0.122], [24, 0.043], [19, 0.043]] },
  { text: " played", options: [["▁played", 0.918], ["▁were", 0.037], ["▁saw", 0.034], ["▁had", 0.009]], picked: 0, attention: [[33, 0.401], [29, 0.124], [23, 0.11], [5, 0.058], [4, 0.049], [31, 0.032]] },
  { text: " together", options: [["▁together", 0.91], ["▁game", 0.036], ["▁catch", 0.027], ["▁hid", 0.022]], picked: 0, attention: [[34, 0.597], [4, 0.081], [33, 0.065], [11, 0.031], [32, 0.024], [29, 0.022]] },
  { text: " in", options: [["▁in", 0.964], ["▁all", 0.013], [",", 0.01], ["▁and", 0.006]], picked: 0, attention: [[34, 0.206], [4, 0.203], [0, 0.107], [35, 0.095], [22, 0.058], [33, 0.049]] },
  { text: " the", options: [["▁the", 1.0], ["t", 0.0], ["s", 0.0], ["▁search", 0.0]], picked: 0, attention: [[36, 0.476], [14, 0.047], [33, 0.047], [27, 0.047], [32, 0.038], [21, 0.032]] },
  { text: " park.", options: [["▁park", 0.609], ["▁park.", 0.379], ["▁garden", 0.009], ["▁", 0.001]], picked: 1, attention: [[6, 0.175], [26, 0.14], [21, 0.128], [29, 0.104], [36, 0.079], [34, 0.07]] },
];
