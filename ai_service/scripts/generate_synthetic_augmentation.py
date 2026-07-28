"""
Synthetic Data Augmentation Generator
SENTRY AI Research ML Workflow

Generates synthetic feature sequences strictly as data augmentation to improve model
generalization and regularization during PyTorch LSTM training.
"""

import os
import torch
import numpy as np
from typing import Dict, Any

def generate_synthetic_augmentation(num_sequences: int = 1000, seq_len: int = 30, feature_dim: int = 10) -> Dict[str, Any]:
    np.random.seed(1337)
    
    aug_X = []
    aug_Y = []
    
    for i in range(num_sequences):
        is_panic = i % 3 == 0
        
        if not is_panic:
            base_density = np.random.uniform(0.1, 0.4)
            base_speed = np.random.uniform(0.8, 2.2)
            base_entropy = np.random.uniform(0.15, 0.35)
            base_of = np.random.uniform(1.0, 3.5)
            
            # Generate 30 frames with subtle random walk
            densities = np.clip(base_density + np.random.normal(0, 0.02, size=seq_len), 0.05, 0.5)
            speeds = np.clip(base_speed + np.random.normal(0, 0.1, size=seq_len), 0.5, 3.0)
            vel_vars = np.clip(np.random.normal(0.12, 0.02, size=seq_len), 0.02, 0.3)
            accels = np.clip(np.random.normal(0.06, 0.02, size=seq_len), 0.0, 0.25)
            entropies = np.clip(base_entropy + np.random.normal(0, 0.02, size=seq_len), 0.05, 0.4)
            ofs = np.clip(base_of + np.random.normal(0, 0.2, size=seq_len), 0.5, 4.5)
            dirs = np.random.uniform(0, 360, size=seq_len)
            congestions = np.clip(np.random.normal(0.15, 0.03, size=seq_len), 0.0, 0.35)
            occupancies = np.clip(np.random.normal(0.25, 0.04, size=seq_len), 0.1, 0.5)
            inter_dists = np.clip(np.random.normal(3.8, 0.3, size=seq_len), 2.2, 5.5)
            
            p10 = float(np.clip(np.random.normal(12.0, 3.0), 5.0, 25.0))
            p20 = float(np.clip(np.random.normal(14.0, 3.5), 5.0, 28.0))
            p30 = float(np.clip(np.random.normal(15.0, 4.0), 5.0, 30.0))
        else:
            ramp = np.linspace(0.1, 1.0, seq_len)
            densities = np.clip(0.3 + ramp * 0.5 + np.random.normal(0, 0.03, size=seq_len), 0.1, 0.9)
            speeds = np.clip(2.0 + ramp * 8.0 + np.random.normal(0, 0.3, size=seq_len), 1.0, 11.0)
            vel_vars = np.clip(0.3 + ramp * 2.5 + np.random.normal(0, 0.1, size=seq_len), 0.1, 4.0)
            accels = np.clip(0.2 + ramp * 4.0 + np.random.normal(0, 0.2, size=seq_len), 0.0, 6.0)
            entropies = np.clip(0.3 + ramp * 0.6 + np.random.normal(0, 0.03, size=seq_len), 0.1, 0.95)
            ofs = np.clip(3.0 + ramp * 16.0 + np.random.normal(0, 0.6, size=seq_len), 1.0, 22.0)
            dirs = np.random.uniform(0, 360, size=seq_len)
            congestions = np.clip(0.25 + ramp * 0.6 + np.random.normal(0, 0.04, size=seq_len), 0.0, 0.9)
            occupancies = np.clip(0.35 + ramp * 0.5 + np.random.normal(0, 0.04, size=seq_len), 0.1, 0.9)
            inter_dists = np.clip(3.8 - ramp * 2.5 + np.random.normal(0, 0.2, size=seq_len), 0.5, 5.0)
            
            p10 = float(np.clip(np.random.normal(65.0, 8.0), 45.0, 88.0))
            p20 = float(np.clip(np.random.normal(78.0, 7.0), 55.0, 95.0))
            p30 = float(np.clip(np.random.normal(86.0, 6.0), 65.0, 99.0))
            
        seq_matrix = np.column_stack([
            densities, speeds, vel_vars, accels, entropies,
            ofs, dirs, congestions, occupancies, inter_dists
        ]).astype(np.float32)
        
        aug_X.append(seq_matrix)
        aug_Y.append([p10, p20, p30])

    data_dict = {
        "X": torch.tensor(np.array(aug_X), dtype=torch.float32),
        "Y": torch.tensor(np.array(aug_Y), dtype=torch.float32),
        "type": "synthetic_augmentation",
        "num_sequences": num_sequences
    }
    
    output_path = os.path.join(os.path.dirname(__file__), "..", "datasets", "synthetic", "augmented_sequences.pt")
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    torch.save(data_dict, output_path)
    
    print(f"[AUGMENTATION] Generated {num_sequences} synthetic augmentation samples at {output_path}")
    return data_dict

if __name__ == "__main__":
    generate_synthetic_augmentation(num_sequences=1000)
