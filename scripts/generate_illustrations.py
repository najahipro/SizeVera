import os
import cv2
import numpy as np
from PIL import Image

def points_to_bezier_path(pts):
    if len(pts) < 3:
        return ''
    N = len(pts)
    d = [f'M {pts[0][0]:.2f} {pts[0][1]:.2f}']
    for i in range(N):
        p0 = pts[(i - 1) % N]
        p1 = pts[i]
        p2 = pts[(i + 1) % N]
        p3 = pts[(i + 2) % N]
        c1 = p1 + (p2 - p0) / 6.0
        c2 = p2 - (p3 - p1) / 6.0
        d.append(f'C {c1[0]:.2f} {c1[1]:.2f} {c2[0]:.2f} {c2[1]:.2f} {p2[0]:.2f} {p2[1]:.2f}')
    d.append('Z')
    return ' '.join(d)

def vectorize_mask_to_svg(stroke_mask, transform_fn, approx_eps=0.75, min_area=15):
    # Find all contours including holes with RETR_CCOMP
    cnts, hier = cv2.findContours(stroke_mask, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_TC89_KCOS)
    path_cmds = []
    
    for cnt in cnts:
        area = cv2.contourArea(cnt)
        if area < min_area:
            continue
        approx = cv2.approxPolyDP(cnt, approx_eps, True)
        if len(approx) < 3:
            continue
        pts = approx.reshape(-1, 2).astype(float)
        # Transform points
        transformed_pts = np.array([transform_fn(pt[0], pt[1]) for pt in pts])
        path_str = points_to_bezier_path(transformed_pts)
        if path_str:
            path_cmds.append(path_str)
            
    return ' '.join(path_cmds)

def create_foot_male(src_path, dest_path):
    im = Image.open(src_path).convert('RGBA')
    arr = np.array(im)
    stroke = (arr[:,:,0] < 140) & (arr[:,:,1] < 140) & (arr[:,:,2] < 140) & (arr[:,:,3] > 60)
    stroke_u8 = stroke.astype(np.uint8) * 255
    
    # Remove isolated specks
    nb_components, output, stats, centroids = cv2.connectedComponentsWithStats(stroke_u8, connectivity=8)
    clean_stroke = np.zeros_like(stroke_u8)
    for i in range(1, nb_components):
        if stats[i, cv2.CC_STAT_AREA] >= 15:
            clean_stroke[output == i] = 255
            
    # Find bounds
    y_idx, x_idx = np.where(clean_stroke > 0)
    min_x, max_x = x_idx.min(), x_idx.max()
    min_y, max_y = y_idx.min(), y_idx.max()
    w = max_x - min_x + 1
    h = max_y - min_y + 1
    
    # Target: heel at X=55, toe at X=325 -> width=270
    scale = 270.0 / w
    target_h = h * scale
    # Target Y centered between 22 and 136
    target_y0 = (136 + 22 - target_h) / 2.0
    
    def transform(x, y):
        tx = 55.0 + (x - min_x) * scale
        ty = target_y0 + (y - min_y) * scale
        return (tx, ty)
        
    path_d = vectorize_mask_to_svg(clean_stroke, transform, approx_eps=0.7)
    
    svg_content = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 170" role="img" aria-label="Adult male right foot outline">
  <path d="{path_d}" fill="currentColor" fill-rule="evenodd" />
</svg>
'''
    with open(dest_path, 'w', encoding='utf-8') as f:
        f.write(svg_content)
    print(f'Created {dest_path} (size: {len(svg_content)} bytes)')

def create_foot_female(src_path, dest_path):
    im = Image.open(src_path).convert('RGBA')
    arr = np.array(im)
    stroke = (arr[:,:,0] < 140) & (arr[:,:,1] < 140) & (arr[:,:,2] < 140) & (arr[:,:,3] > 60)
    stroke_u8 = stroke.astype(np.uint8) * 255
    
    # Repair missing stroke at top of big toe (bridge gap between (832, 45) and (846, 58))
    cv2.line(stroke_u8, (832, 45), (846, 58), 255, 6)
    
    # Remove isolated specks
    nb_components, output, stats, centroids = cv2.connectedComponentsWithStats(stroke_u8, connectivity=8)
    clean_stroke = np.zeros_like(stroke_u8)
    for i in range(1, nb_components):
        if stats[i, cv2.CC_STAT_AREA] >= 15:
            clean_stroke[output == i] = 255
            
    # Find bounds
    y_idx, x_idx = np.where(clean_stroke > 0)
    min_x, max_x = x_idx.min(), x_idx.max()
    min_y, max_y = y_idx.min(), y_idx.max()
    w = max_x - min_x + 1
    h = max_y - min_y + 1
    
    # Target: heel at X=55, toe at X=325 -> width=270
    scale = 270.0 / w
    target_h = h * scale
    # Target Y centered between 24 and 136
    target_y0 = (136 + 24 - target_h) / 2.0
    
    def transform(x, y):
        tx = 55.0 + (x - min_x) * scale
        ty = target_y0 + (y - min_y) * scale
        return (tx, ty)
        
    path_d = vectorize_mask_to_svg(clean_stroke, transform, approx_eps=0.7)
    
    svg_content = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 170" role="img" aria-label="Adult female right foot outline">
  <path d="{path_d}" fill="currentColor" fill-rule="evenodd" />
</svg>
'''
    with open(dest_path, 'w', encoding='utf-8') as f:
        f.write(svg_content)
    print(f'Created {dest_path} (size: {len(svg_content)} bytes)')

def create_foot_child(src_path, dest_path):
    im = Image.open(src_path).convert('RGBA')
    arr = np.array(im)
    stroke = (arr[:,:,0] < 140) & (arr[:,:,1] < 140) & (arr[:,:,2] < 140) & (arr[:,:,3] > 60)
    stroke_u8 = stroke.astype(np.uint8) * 255
    
    # Remove isolated specks
    nb_components, output, stats, centroids = cv2.connectedComponentsWithStats(stroke_u8, connectivity=8)
    clean_stroke = np.zeros_like(stroke_u8)
    for i in range(1, nb_components):
        if stats[i, cv2.CC_STAT_AREA] >= 15:
            clean_stroke[output == i] = 255
            
    # Find bounds
    y_idx, x_idx = np.where(clean_stroke > 0)
    min_x, max_x = x_idx.min(), x_idx.max()
    min_y, max_y = y_idx.min(), y_idx.max()
    w = max_x - min_x + 1
    h = max_y - min_y + 1
    
    # Target: heel at X=55, toe at X=325 -> width=270
    scale = 270.0 / w
    target_h = h * scale
    # Target Y centered between 16 and 144
    target_y0 = (144 + 16 - target_h) / 2.0
    
    def transform(x, y):
        tx = 55.0 + (x - min_x) * scale
        ty = target_y0 + (y - min_y) * scale
        return (tx, ty)
        
    path_d = vectorize_mask_to_svg(clean_stroke, transform, approx_eps=0.7)
    
    svg_content = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 170" role="img" aria-label="Child right foot outline">
  <path d="{path_d}" fill="currentColor" fill-rule="evenodd" />
</svg>
'''
    with open(dest_path, 'w', encoding='utf-8') as f:
        f.write(svg_content)
    print(f'Created {dest_path} (size: {len(svg_content)} bytes)')

def create_hand_female_wrist(src_path, dest_path):
    im = Image.open(src_path).convert('RGBA')
    arr = np.array(im)
    stroke = (arr[:,:,0] < 140) & (arr[:,:,1] < 140) & (arr[:,:,2] < 140) & (arr[:,:,3] > 60)
    stroke_u8 = stroke.astype(np.uint8) * 255
    
    # Remove isolated specks
    nb_components, output, stats, centroids = cv2.connectedComponentsWithStats(stroke_u8, connectivity=8)
    clean_stroke = np.zeros_like(stroke_u8)
    for i in range(1, nb_components):
        if stats[i, cv2.CC_STAT_AREA] >= 15:
            clean_stroke[output == i] = 255
            
    # Find bounds
    y_idx, x_idx = np.where(clean_stroke > 0)
    min_x, max_x = x_idx.min(), x_idx.max()
    min_y, max_y = y_idx.min(), y_idx.max()
    w = max_x - min_x + 1
    h = max_y - min_y + 1
    
    # Original wrist crease at y=700, center x=313.5
    # Target: fingertip at Y=18, wrist crease at Y=191, center X=175
    scale = (191.0 - 18.0) / (700.0 - min_y)
    
    def transform(x, y):
        tx = 175.0 + (x - 313.5) * scale
        ty = 18.0 + (y - min_y) * scale
        return (tx, ty)
        
    path_d = vectorize_mask_to_svg(clean_stroke, transform, approx_eps=0.7)
    
    svg_content = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 280" role="img" aria-label="Female hand wrist measurement line art">
  <path d="{path_d}" fill="currentColor" fill-rule="evenodd" />
</svg>
'''
    with open(dest_path, 'w', encoding='utf-8') as f:
        f.write(svg_content)
    print(f'Created {dest_path} (size: {len(svg_content)} bytes)')

if __name__ == '__main__':
    folder = r'C:/Users/amina/.gemini/antigravity/brain/09ade85c-3828-4b79-90ee-ba3105a05991/.user_uploaded'
    out_dir = r'c:\Users\amina\OneDrive\Documents\SizeVera\public\illustrations'
    os.makedirs(out_dir, exist_ok=True)
    
    create_foot_male(os.path.join(folder, 'media_1796046953443_929cc384.png'), os.path.join(out_dir, 'foot-male.svg'))
    create_foot_female(os.path.join(folder, 'media_1796046953191_b12ee984.png'), os.path.join(out_dir, 'foot-female.svg'))
    create_foot_child(os.path.join(folder, 'media_1796046953374_fa6e3886.png'), os.path.join(out_dir, 'foot-child.svg'))
    create_hand_female_wrist(os.path.join(folder, 'media_1796046953441_9ffcf4f9.png'), os.path.join(out_dir, 'hand-female-wrist.svg'))
