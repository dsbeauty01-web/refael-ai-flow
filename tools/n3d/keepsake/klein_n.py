import torch,sys,time
from PIL import Image
from diffusers import Flux2KleinPipeline
p=Flux2KleinPipeline.from_pretrained('/workspace/klein',torch_dtype=torch.bfloat16).to('cuda'); print('loaded',flush=True)
you=Image.open('/workspace/tpl0.png').convert('RGB')
POSE=" Exactly the same standing pose, same body size and same position in the picture, whole body with feet visible, facing the camera, arms relaxed and slightly away from the body, two arms with hands of five fingers, two legs."
CL=" It still wears the same lime green knitted sweater, the same navy track pants with a white side stripe and the same sneakers."
R={
'cub':"Turn this girl into an original cute creature standing on two legs, a character from a high-end 3D animated feature film: thick soft russet fur with cream spots and visible strands, very long soft leaf-shaped ears hanging down to the shoulders, two tiny antler buds, big warm brown eyes, small nose, closed friendly smile, two long furry russet braids, furry hands."+CL+" Plain light grey studio background, soft light, no shadow."+POSE,
'fluff':"Turn this girl into an original real living fluffy creature, photorealistic, filmed with a cinema camera, like a real animal: very long soft cream and peach fur with natural fine strands moving in the wind, big floppy furry ears, two small velvet antlers with tiny leaves, big kind round amber eyes with wet reflections, small nose, closed gentle smile, furry hands."+CL+" Photorealistic city rooftop at golden sunset, flat floor, warm back light glowing through the fur, shallow depth of field."+POSE,
'moss':"Turn this girl into an original real living forest being, photorealistic, filmed with a cinema camera: bark-textured face and hands, thick green moss hair with tiny ferns, long braids made of vines with small glowing flowers, large wet amber eyes, closed soft smile. Wearing a thick loose knee-length poncho made of moss and leaves, loose brown woven trousers and leather boots. Photorealistic night forest clearing, blue moonlight, mist and warm glowing mushrooms, fireflies, shallow depth of field, flat mossy ground."+POSE,
}
nv=Image.open('/workspace/ref_nova.png').convert('RGB')
for s in (1,2,3,4):
    p(prompt="The same 3D animated cartoon girl, exactly the same face, same pink fluffy hair, same magenta earrings, same yellow scarf, purple denim jacket, dark blue shorts and lilac boots, same proportions. High-end 3D animated feature film render, bright warm soft studio light on the face, clear warm light brown skin, big wide open bright eyes with sparkling highlights looking at the camera, happy smile, crisp detailed hair and fabric. She stands facing the camera, arms relaxed at her sides slightly away from the body, whole body and both boots visible. Plain light grey background.",image=[nv],height=1152,width=864,num_inference_steps=4,guidance_scale=1.0,generator=torch.Generator('cuda').manual_seed(s)).images[0].save(f'/workspace/r_nova_{s}.png')
print('NOVAREF',flush=True)
