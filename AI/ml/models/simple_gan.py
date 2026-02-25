import torch
import torch.nn as nn


class SimpleGenerator(nn.Module):
    """Simple generator for 128x128 images - faster training."""
    
    def __init__(self, latent_dim=100, param_dim=4, ngf=64):
        super(SimpleGenerator, self).__init__()
        
        self.latent_dim = latent_dim
        self.param_dim = param_dim
        self.input_dim = latent_dim + param_dim
        
        # Simpler architecture: 128x128 output
        self.main = nn.Sequential(
            # 1x1 -> 4x4
            nn.ConvTranspose2d(self.input_dim, ngf * 8, 4, 1, 0, bias=False),
            nn.BatchNorm2d(ngf * 8),
            nn.ReLU(True),
            
            # 4x4 -> 8x8
            nn.ConvTranspose2d(ngf * 8, ngf * 4, 4, 2, 1, bias=False),
            nn.BatchNorm2d(ngf * 4),
            nn.ReLU(True),
            
            # 8x8 -> 16x16
            nn.ConvTranspose2d(ngf * 4, ngf * 2, 4, 2, 1, bias=False),
            nn.BatchNorm2d(ngf * 2),
            nn.ReLU(True),
            
            # 16x16 -> 32x32
            nn.ConvTranspose2d(ngf * 2, ngf, 4, 2, 1, bias=False),
            nn.BatchNorm2d(ngf),
            nn.ReLU(True),
            
            # 32x32 -> 64x64
            nn.ConvTranspose2d(ngf, ngf // 2, 4, 2, 1, bias=False),
            nn.BatchNorm2d(ngf // 2),
            nn.ReLU(True),
            
            # 64x64 -> 128x128
            nn.ConvTranspose2d(ngf // 2, 3, 4, 2, 1, bias=False),
            nn.Tanh()
        )
    
    def forward(self, noise, params):
        x = torch.cat([noise, params], dim=1)
        x = x.view(-1, self.input_dim, 1, 1)
        return self.main(x)


class SimpleDiscriminator(nn.Module):
    """Simple discriminator for 128x128 images."""
    
    def __init__(self, param_dim=4, ndf=64):
        super(SimpleDiscriminator, self).__init__()
        
        self.param_dim = param_dim
        
        self.main = nn.Sequential(
            # 128x128 -> 64x64
            nn.Conv2d(3 + param_dim, ndf // 2, 4, 2, 1, bias=False),
            nn.LeakyReLU(0.2, inplace=True),
            
            # 64x64 -> 32x32
            nn.Conv2d(ndf // 2, ndf, 4, 2, 1, bias=False),
            nn.BatchNorm2d(ndf),
            nn.LeakyReLU(0.2, inplace=True),
            
            # 32x32 -> 16x16
            nn.Conv2d(ndf, ndf * 2, 4, 2, 1, bias=False),
            nn.BatchNorm2d(ndf * 2),
            nn.LeakyReLU(0.2, inplace=True),
            
            # 16x16 -> 8x8
            nn.Conv2d(ndf * 2, ndf * 4, 4, 2, 1, bias=False),
            nn.BatchNorm2d(ndf * 4),
            nn.LeakyReLU(0.2, inplace=True),
            
            # 8x8 -> 4x4
            nn.Conv2d(ndf * 4, ndf * 8, 4, 2, 1, bias=False),
            nn.BatchNorm2d(ndf * 8),
            nn.LeakyReLU(0.2, inplace=True),
            
            # 4x4 -> 1x1
            nn.Conv2d(ndf * 8, 1, 4, 1, 0, bias=False),
            nn.Sigmoid()
        )
    
    def forward(self, image, params):
        batch_size = image.size(0)
        params_spatial = params.view(batch_size, self.param_dim, 1, 1)
        params_spatial = params_spatial.expand(batch_size, self.param_dim, 128, 128)
        x = torch.cat([image, params_spatial], dim=1)
        output = self.main(x)
        return output.view(batch_size, 1)
